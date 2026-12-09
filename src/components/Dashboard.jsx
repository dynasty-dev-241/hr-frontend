import React, { useState, useEffect } from 'react';
import {
  User,
  FileText,
  Briefcase,
  LogOut,
  Plus,
  CheckCircle,
  Clock,
  MapPin,
  Building,
  Menu,
  X, ArrowLeft
} from 'lucide-react';

import JobsPage from './JobsPage';
import {
  getMySubscription,
  getSubscriptionTransactions,
} from '../api/subscriptions';

import { getEmployerVerificationPaymentHistory } from '../api/payments';


// Helper functions for Dashboard() component:
const HISTORY_LIMIT = 50;

// async function fetchAllHistoryPages(fetchPage, key) {
//   const firstPage = await fetchPage(1);
//   const records = firstPage?.[key] || [];

//   const totalPages = Math.max(
//     1,
//     Number(firstPage?.pagination?.totalPages) || 1
//   );

//   if (totalPages === 1) return records;

//   const remainingPages = await Promise.all(
//     Array.from({ length: totalPages - 1 }, (_, index) =>
//       fetchPage(index + 2)
//     )
//   );

//   return [
//     ...records,
//     ...remainingPages.flatMap(page => page?.[key] || []),
//   ];
// }

// Paginating things up, into multiples of 5 pages:

async function fetchAllHistoryPages(fetchPage, key) {
  const firstPage = await fetchPage(1);
  const records = [...(firstPage?.[key] || [])];

  const totalPages = Math.max(
    1,
    Number(firstPage?.pagination?.totalPages) || 1
  );

  for (let start = 2; start <= totalPages; start += 5) {
    const end = Math.min(start + 4, totalPages);

    const pages = await Promise.all(
      Array.from(
        { length: end - start + 1 },
        (_, index) => fetchPage(start + index)
      )
    );

    records.push(
      ...pages.flatMap(page => page?.[key] || [])
    );
  }

  return records;
}


function getPaidSpending(records = []) {
  return records
    .filter(transaction => transaction.status === 'paid')
    .reduce((totals, transaction) => {
      const currency = transaction.currency || 'NGN';
      const amount = Number(transaction.amount) || 0;

      totals[currency] = (totals[currency] || 0) + amount;

      return totals;
    }, {});
}

function formatSpending(totals = {}) {
  const entries = Object.entries(totals);

  if (!entries.length) return 'No paid transactions';

  return entries
    .map(([currency, amount]) => {
      try {
        return new Intl.NumberFormat('en-NG', {
          style: 'currency',
          currency,
        }).format(amount);
      } catch {
        return `${currency} ${amount.toLocaleString()}`;
      }
    })
    .join(' / ');
}

export default function Dashboard() {
  const [user, setUser] = useState({ name: localStorage.fullName, role: 'Employee' });
  const [metrics, setMetrics] = useState({ applicationsSent: 0, interviewsScheduled: 0, profileStrength: '0%' });
  const [activities, setActivities] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [activeCv, setActiveCv] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [greeting, setGreeting] = useState('Hello');
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [billing, setBilling] = useState({
    loading: true,
    subscription: null,
    plan: null,
    isPaid: false,
    subscriptionSpending: {},
    employerVerificationSpending: {},
    totalSpending: {},
    error: null,
  });

  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting('Good morning');
    else if (hr < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        };

        const [userRes, jobsRes, dashboardRes] = await Promise.all([
          fetch('http://localhost:5000/api/v1/user/profile', { headers }),
          fetch('http://localhost:5000/api/v1/jobs', { headers }),
          fetch('http://localhost:5000/api/v1/dashboard/summary', { headers })
        ]);

        if (userRes.ok && jobsRes.ok && dashboardRes.ok) {
          const userData = await userRes.json();
          const jobsData = await jobsRes.json();
          const dashboardData = await dashboardRes.json();

          setUser({ name: userData.name, role: userData.role || 'Employee' });
          setJobs(jobsData.jobs || []);
          setMetrics({
            applicationsSent: dashboardData.applicationsSent || 0,
            interviewsScheduled: dashboardData.interviewsScheduled || 0,
            profileStrength: dashboardData.profileStrength || '50%'
          });
          setActivities(dashboardData.recentActivities || []);
          setActiveCv(dashboardData.activeCv || null);
        }
      } catch (error) {
        console.error('Error communicating with Node.js backend: ', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchBillingData = async () => {
      const results = await Promise.allSettled([
        getMySubscription(),

        fetchAllHistoryPages(
          page =>
            getSubscriptionTransactions({
              page,
              limit: HISTORY_LIMIT,
            }),
          'transactions'
        ),

        fetchAllHistoryPages(
          page =>
            getEmployerVerificationPaymentHistory({
              page,
              limit: HISTORY_LIMIT,
            }),
          'payments'
        ),
      ]);

      if (cancelled) return;

      const subscriptionResult = results[0];
      const subscriptionTransactionsResult = results[1];
      const employerPaymentsResult = results[2];

      const subscriptionData =
        subscriptionResult.status === 'fulfilled'
          ? subscriptionResult.value
          : null;

      const subscriptionTransactions =
        subscriptionTransactionsResult.status === 'fulfilled'
          ? subscriptionTransactionsResult.value
          : [];

      const employerPayments =
        employerPaymentsResult.status === 'fulfilled'
          ? employerPaymentsResult.value
          : [];

      const subscriptionSpending =
        getPaidSpending(subscriptionTransactions);

      const employerVerificationSpending =
        getPaidSpending(employerPayments);

      const totalSpending = {
        ...subscriptionSpending,
      };

      Object.entries(employerVerificationSpending).forEach(
        ([currency, amount]) => {
          totalSpending[currency] =
            (totalSpending[currency] || 0) + amount;
        }
      );

      const failedRequests = results.filter(
        result => result.status === 'rejected'
      );

      setBilling({
        loading: false,
        subscription: subscriptionData?.subscription || null,
        plan: subscriptionData?.plan || null,
        isPaid: subscriptionData?.isPaid === true,
        subscriptionSpending,
        employerVerificationSpending,
        totalSpending,
        error: failedRequests.length
          ? 'Some subscription or payment information could not be loaded.'
          : null,
      });
    };

    fetchBillingData();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleJobApply = async (jobId) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:5000/api/jobs/apply', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ jobId })
      });

      if (response.ok) {
        setJobs(prevJobs =>
          prevJobs.map(job => job.id === jobId ? { ...job, status: 'Applied' } : job)
        );
        setMetrics(prev => ({ ...prev, applicationsSent: prev.applicationsSent + 1 }));
      }
    } catch (err) {
      console.error('Application processing error: ', err);
    }
  };

  const PAGE_TITLES = {
    'cv-builder': 'CV Builder & Manager',
    'jobs': 'Apply for Jobs',
  };

  /* ─── Nav items (DRY helper to avoid repetition) ──────────────────────── */
  const navItems = [
    { id: 'overview', label: 'Overview', Icon: User },
    { id: 'cv-builder', label: 'Build / Manage CV', Icon: FileText },
    { id: 'jobs', label: 'Apply for Jobs', Icon: Briefcase },
  ];

  const NavLinks = ({ onSelect }) => (
    <nav className="space-y-1">
      {navItems.map(({ id, label, Icon }) => (
        <button
          key={id}
          onClick={() => { setActiveTab(id); onSelect?.(); }}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
            ${activeTab === id
              ? 'bg-emerald-600 text-white'
              : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}
        >
          <Icon size={18} />
          {label}
        </button>
      ))}
    </nav>
  );

  /* ─── Loading screen ───────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="h-screen w-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
          <p className="text-xs font-semibold text-zinc-500 tracking-wider">LOADING PROFILE…</p>
        </div>
      </div>
    );
  }

  /* ─── Logo mark ────────────────────────────────────────────────────────── */
  const Logo = () => (
    <div className="flex items-center gap-2">
      <div className="h-8 w-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-black shrink-0">H</div>
      <span className="text-xl font-bold tracking-wider">
        HR<span className="text-emerald-500">NEXUS</span>
      </span>
    </div>
  );

  /* ─── Avatar initials ──────────────────────────────────────────────────── */
  const initials = user.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="flex h-screen bg-slate-50 text-black font-sans relative overflow-hidden">

      {/* ═══════════════════════════════════════════════════════════════════
          DESKTOP SIDEBAR  (≥ md)
      ═══════════════════════════════════════════════════════════════════ */}
      <aside className="hidden md:flex w-60 lg:w-64 bg-black text-white flex-col justify-between p-5 lg:p-6 shrink-0">
        <div>
          <div className="mb-10">
            <Logo />
          </div>
          <NavLinks />
        </div>
        <button className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400 transition-colors">
          <LogOut size={18} /> Logout
        </button>
      </aside>

      {/* ═══════════════════════════════════════════════════════════════════
          MOBILE DRAWER OVERLAY  (< md)
      ═══════════════════════════════════════════════════════════════════ */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-50 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          {/* Slide-in panel */}
          <aside
            className="absolute left-0 top-0 h-full w-64 max-w-[80vw] bg-black text-white flex flex-col justify-between p-5"
            onClick={e => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-10">
                <Logo />
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-gray-400 hover:text-white p-1 rounded transition-colors"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>
              <NavLinks onSelect={() => setIsMobileMenuOpen(false)} />
            </div>
            <button className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400 transition-colors">
              <LogOut size={18} /> Logout
            </button>
          </aside>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          MAIN CONTENT
      ═══════════════════════════════════════════════════════════════════ */}
      <main className="flex-1 flex flex-col overflow-y-auto min-w-0">

        {/* ── Sticky top header ────────────────────────────────────────── */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4 flex justify-between items-center sticky top-0 z-10">

          {/* Left: hamburger + greeting */}
          {/* <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-1.5 text-black hover:bg-zinc-100 rounded transition-colors shrink-0"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl md:text-2xl font-bold tracking-tight text-zinc-900 truncate">
                {greeting},&nbsp;
                <span className="text-emerald-600">{user.name}</span>! 👋
              </h1>
              <p className="hidden sm:block text-xs text-gray-500 mt-0.5">
                Welcome back to your career portal.
              </p>
            </div>
          </div> */}

          <div className="flex items-center gap-2 md:gap-3 min-w-0">

            {/* Hamburger — mobile only */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-1.5 text-black hover:bg-zinc-100 rounded transition-colors shrink-0"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            {/* Back button — visible on all sizes when not on overview */}
            {activeTab !== 'overview' && (
              <button
                onClick={() => setActiveTab('overview')}
                className="flex items-center gap-1 text-sm font-semibold text-gray-500
                 hover:text-gray-900 hover:bg-gray-100 px-2 py-1.5 rounded-lg
                 transition-all shrink-0"
                aria-label="Back to overview"
              >
                <ArrowLeft size={16} />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}

            {/* Title / breadcrumb area */}
            <div className="min-w-0">
              {activeTab === 'overview' ? (
                <>
                  <h1 className="text-base sm:text-xl md:text-2xl font-bold tracking-tight text-zinc-900 truncate">
                    {greeting},&nbsp;<span className="text-emerald-600">{user.name}</span>! 👋
                  </h1>
                  <p className="hidden sm:block text-xs text-gray-500 mt-0.5">
                    Welcome back to your career portal.
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-0.5">
                    <span
                      className="hover:text-gray-600 cursor-pointer transition-colors"
                      onClick={() => setActiveTab('overview')}
                    >
                      Dashboard
                    </span>
                    <span>/</span>
                    <span className="text-gray-900 font-semibold">{PAGE_TITLES[activeTab]}</span>
                  </div>
                  <h1 className="text-base sm:text-lg font-bold text-zinc-900">
                    {PAGE_TITLES[activeTab]}
                  </h1>
                </>
              )}
            </div>

          </div>

          {/* Right: user badge + avatar */}
          <div className="flex items-center gap-2 md:gap-3 shrink-0 ml-2">
            {/* Name + role badge — hide name on tiny screens to save space */}
            <div className="text-right hidden xs:block">
              <p className="text-sm font-semibold text-zinc-950 leading-tight hidden sm:block">{user.name}</p>
              <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-medium whitespace-nowrap">
                {user.role}
              </span>
            </div>
            <div className="h-9 w-9 md:h-10 md:w-10 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-sm border-2 border-emerald-500 shrink-0">
              {initials}
            </div>
          </div>
        </header>

        {/* ── Tab content ──────────────────────────────────────────────── */}
        <div className="p-4 md:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6 md:space-y-8">

          {/* ══════════════ TAB 1: OVERVIEW ══════════════ */}
          {activeTab === 'overview' && (
            <div className="space-y-5 md:space-y-6">

              {/* Metric cards */}
              <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">

                <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm font-medium text-gray-500">Applications Sent</p>
                    <h3 className="text-2xl md:text-3xl font-bold mt-1">{metrics.applicationsSent}</h3>
                  </div>
                  <div className="p-2.5 md:p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                    <CheckCircle size={22} />
                  </div>
                </div>

                <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-xs md:text-sm font-medium text-gray-500">Interviews Scheduled</p>
                    <h3 className="text-2xl md:text-3xl font-bold mt-1">{metrics.interviewsScheduled}</h3>
                  </div>
                  <div className="p-2.5 md:p-3 bg-zinc-100 text-black rounded-lg shrink-0">
                    <Clock size={22} />
                  </div>
                </div>

                {/* 3rd card: full-width on xs single col, spans 2 on xs two-col, normal on md+ */}
                <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between xs:col-span-2 md:col-span-1">
                  <div>
                    <p className="text-xs md:text-sm font-medium text-gray-500">Profile Strength</p>
                    <h3 className="text-2xl md:text-3xl font-bold mt-1">{metrics.profileStrength}</h3>
                  </div>
                  <div className="p-2.5 md:p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                    <FileText size={22} />
                  </div>
                </div>
              </div>


              {/* Subscription and Payments Overview */}
              <section className="space-y-4">

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-zinc-900">
                      Subscription & Payments
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Manage your plan and monitor your payment history.
                    </p>
                  </div>
                </div>

                {billing.loading ? (
                  <div className="bg-white border border-gray-200 rounded-xl p-5">
                    <p className="text-sm text-gray-500">
                      Loading subscription and payment information...
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Current Subscription */}
                    <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm">
                      {(() => {
                        const subscription = billing.subscription;
                        const planName =
                          subscription?.planSnapshot?.name ||
                          billing.plan?.name ||
                          'Free Plan';

                        const periodEnd = subscription?.currentPeriodEnd;
                        const validPeriodEnd =
                          periodEnd && !Number.isNaN(new Date(periodEnd).getTime());

                        const status = subscription?.status || 'free';
                        const isCancelling = subscription?.cancelAtPeriodEnd === true;

                        const formattedEndDate = validPeriodEnd
                          ? new Intl.DateTimeFormat('en-NG', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          }).format(new Date(periodEnd))
                          : null;

                        return (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                            <div>
                              <p className="text-xs font-medium text-gray-500">
                                CURRENT SUBSCRIPTION
                              </p>

                              <h3 className="text-xl font-bold text-zinc-900 mt-2">
                                {planName}
                              </h3>

                              <div className="flex flex-wrap items-center gap-2 mt-2">
                                <span
                                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${billing.isPaid
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-zinc-100 text-zinc-700'
                                    }`}
                                >
                                  {billing.isPaid ? 'Paid Access' : 'Free Access'}
                                </span>

                                <span className="text-xs text-gray-500 capitalize">
                                  {status.replaceAll('_', ' ')}
                                </span>
                              </div>

                              {billing.isPaid && formattedEndDate && (
                                <p className="text-sm text-gray-600 mt-3">
                                  {isCancelling ? 'Access ends on' : 'Current period ends on'}{' '}
                                  <strong>{formattedEndDate}</strong>
                                </p>
                              )}

                              {billing.isPaid && !isCancelling && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Automatic renewal: {subscription?.autoRenew ? 'Enabled' : 'Disabled'}
                                </p>
                              )}

                              {isCancelling && (
                                <p className="text-xs text-amber-700 mt-2">
                                  Cancellation is scheduled. Your paid access remains available
                                  until the current period ends.
                                </p>
                              )}

                            </div>

                            <a
                              href="/dashboard/subscription"
                              className="inline-flex items-center justify-center px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
                            >
                              {billing.isPaid ? 'Manage Subscription' : 'View Plans'}
                            </a>

                          </div>
                        );
                      })()}
                    </div>


                    {/* Spending Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <p className="text-xs font-medium text-gray-500">
                          Total Successful Spending
                        </p>

                        <h3 className="text-xl md:text-2xl font-bold mt-2 text-zinc-900 break-words">
                          {formatSpending(billing.totalSpending)}
                        </h3>

                        <p className="text-xs text-gray-400 mt-2">
                          Combined subscription and employer verification payments.
                        </p>
                      </div>

                      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <p className="text-xs font-medium text-gray-500">
                          Subscription Spending
                        </p>

                        <h3 className="text-xl md:text-2xl font-bold mt-2 text-zinc-900 break-words">
                          {formatSpending(billing.subscriptionSpending)}
                        </h3>

                        <p className="text-xs text-gray-400 mt-2">
                          Successful subscription payments and renewals.
                        </p>
                      </div>

                      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm sm:col-span-2 lg:col-span-1">
                        <p className="text-xs font-medium text-gray-500">
                          Employer Verification Spending
                        </p>

                        <h3 className="text-xl md:text-2xl font-bold mt-2 text-zinc-900 break-words">
                          {formatSpending(billing.employerVerificationSpending)}
                        </h3>

                        <p className="text-xs text-gray-400 mt-2">
                          Successful employer verification payments.
                        </p>
                      </div>

                    </div>

                    {/* Payment History Shortcut */}
                    <div className="bg-zinc-900 text-white p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-semibold">
                          Your Payment History
                        </h3>

                        <p className="text-xs text-zinc-400 mt-1">
                          View your subscription payments, renewals and employer verification transactions.
                        </p>
                      </div>

                      <a
                        href="/dashboard/payments"
                        className="inline-flex items-center justify-center px-5 py-2.5 bg-white text-zinc-900 hover:bg-gray-100 text-sm font-semibold rounded-lg transition-colors shrink-0"
                      >
                        View Payments
                      </a>
                    </div>

                    {billing.error && (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                        {billing.error} Please refresh the page to try again.
                      </p>
                    )}

                  </>
                )}

              </section>


              {/* Recent Activity */}
              <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="text-base md:text-lg font-bold mb-4 text-zinc-900">Recent Activity</h3>
                <div className="border-l-2 border-emerald-500 ml-3 space-y-5 md:space-y-6 py-2">
                  {activities.length > 0 ? (
                    activities.map((act, index) => (
                      <div key={index} className="relative pl-5 md:pl-6">
                        <div
                          className={`absolute -left-[7px] top-1.5 h-3 w-3 rounded-full
                            ${act.type === 'update' ? 'bg-zinc-400' : 'bg-emerald-500'}`}
                        />
                        <p className="text-sm font-semibold leading-snug">{act.text}</p>
                        <span className="text-xs text-gray-400">{act.timestamp}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-400 pl-4">No recent activity found.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ══════════════ TAB 2: CV BUILDER ══════════════ */}
          {activeTab === 'cv-builder' && (
            <div className="bg-white p-5 md:p-6 lg:p-8 rounded-xl border border-gray-200 shadow-sm space-y-5 md:space-y-6">
              <div>
                <h2 className="text-lg md:text-xl font-bold text-zinc-900">CV Builder & Manager</h2>
                <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                  Create or upload your optimized resume to increase your match rate.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">

                {/* Build new CV */}
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 md:p-8 flex flex-col items-center justify-center text-center hover:border-emerald-500 transition-colors cursor-pointer group min-h-[160px]">
                  <div className="p-3 md:p-4 bg-emerald-50 text-emerald-600 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition-colors mb-3 md:mb-4">
                    <Plus size={22} />
                  </div>
                  <h4 className="font-semibold text-sm">Build a New CV</h4>
                  <p className="text-xs text-gray-400 mt-1">Use our interactive first-principles template tool.</p>
                </div>

                {/* Active CV card */}
                {activeCv ? (
                  <div className="border border-gray-200 rounded-xl p-5 md:p-6 flex flex-col justify-between bg-zinc-50 min-h-[160px]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 bg-black text-white rounded shrink-0"><FileText size={20} /></div>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-sm truncate">{activeCv.filename}</h4>
                          <p className="text-xs text-gray-400">Updated {activeCv.updatedAt}</p>
                        </div>
                      </div>
                      <span className="text-xs bg-emerald-100 text-emerald-800 font-medium px-2 py-0.5 rounded shrink-0">
                        Active
                      </span>
                    </div>
                    <div className="mt-5 md:mt-6 flex gap-2">
                      <button className="flex-1 text-xs font-semibold py-2 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors">
                        Preview
                      </button>
                      <button className="flex-1 text-xs font-semibold py-2 bg-black text-white rounded hover:bg-zinc-800 transition-colors">
                        Replace
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border border-gray-200 rounded-xl p-5 md:p-6 flex flex-col items-center justify-center bg-zinc-50 text-center min-h-[160px]">
                    <p className="text-sm text-gray-400">
                      No active CV found. Please upload or generate a CV.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════════ TAB 3: JOBS ══════════════ */}
          {activeTab === 'jobs' && (
            <div className="space-y-5 md:space-y-6">
              <div>
                <h2 className="text-lg md:text-xl font-bold text-zinc-900">Explore Open Positions</h2>
                <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                  Find vetted roles matching your tech stack.
                </p>
              </div>

              <div className="space-y-3 md:space-y-4">
                {jobs.length > 0 ? (
                  jobs.map(job => (
                    <div
                      key={job.id}
                      className="bg-white p-4 md:p-6 rounded-xl border border-gray-200 shadow-sm
                                 flex flex-col sm:flex-row sm:items-center justify-between gap-4
                                 hover:border-emerald-300 transition-all"
                    >
                      {/* Job info */}
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <h3 className="font-bold text-base md:text-lg text-zinc-950 leading-tight truncate">
                          {job.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-gray-500 font-medium">
                          <span className="flex items-center gap-1 truncate max-w-[160px]">
                            <Building size={13} className="shrink-0" /> {job.company}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin size={13} className="shrink-0" /> {job.location}
                          </span>
                          <span className="bg-zinc-100 px-2 py-0.5 rounded text-black">{job.type}</span>
                        </div>
                      </div>

                      {/* Apply / Applied button */}
                      <div className="w-full sm:w-auto shrink-0">
                        {job.status === 'Applied' ? (
                          <button
                            disabled
                            className="w-full sm:w-auto px-5 py-2.5 bg-zinc-100 text-zinc-400 font-semibold text-sm rounded-lg cursor-not-allowed"
                          >
                            Applied
                          </button>
                        ) : (
                          <button
                            onClick={() => handleJobApply(job.id)}
                            className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-lg transition-colors"
                          >
                            Apply Now
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm py-10 text-center">
                    <p className="text-sm text-gray-400">No current open roles available.</p>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}