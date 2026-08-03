import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Clock3,
  Eye,
  FileText,
  LayoutDashboard,
  MoreHorizontal,
  PenLine,
  Plus,
  Search,
  Settings,
  Trash2,
  TrendingUp,
  UserRound,
  Users,
  X,
  Menu,
  LogOut,
  ShieldCheck,
  MapPin,
  CalendarDays,
  ExternalLink,
} from 'lucide-react';
import { handleBackToHome } from '../utils/AuthenticationUtilities';

const INITIAL_JOBS = [
  {
    id: 1,
    title: 'Backend Engineer (Node.js)',
    location: 'Lagos, Nigeria',
    type: 'Full-time',
    applicants: 18,
    views: 124,
    status: 'Open',
    posted: '2 days ago',
    salary: '₦350k – ₦550k',
  },
  {
    id: 2,
    title: 'Corporate Driver',
    location: 'Ikeja, Lagos',
    type: 'Full-time',
    applicants: 24,
    views: 189,
    status: 'Open',
    posted: '5 days ago',
    salary: '₦150k – ₦220k',
  },
  {
    id: 3,
    title: 'Kitchen Assistant',
    location: 'Lekki, Lagos',
    type: 'Full-time',
    applicants: 5,
    views: 47,
    status: 'Closed',
    posted: '12 days ago',
    salary: '₦100k – ₦140k',
  },
  {
    id: 4,
    title: 'Frontend Developer',
    location: 'Remote',
    type: 'Contract',
    applicants: 31,
    views: 236,
    status: 'Open',
    posted: '14 days ago',
    salary: '₦300k – ₦500k',
  },
];

const RECENT_APPLICANTS = [
  {
    id: 1,
    name: 'David Adekunle',
    role: 'Backend Engineer (Node.js)',
    time: '12 min ago',
    initials: 'DA',
    status: 'New',
  },
  {
    id: 2,
    name: 'Sarah Ibrahim',
    role: 'Frontend Developer',
    time: '48 min ago',
    initials: 'SI',
    status: 'Review',
  },
  {
    id: 3,
    name: 'Michael Okoro',
    role: 'Corporate Driver',
    time: '2 hrs ago',
    initials: 'MO',
    status: 'Review',
  },
  {
    id: 4,
    name: 'Blessing Eze',
    role: 'Backend Engineer (Node.js)',
    time: '4 hrs ago',
    initials: 'BE',
    status: 'Shortlisted',
  },
];

const ACTIVITY = [
  {
    icon: Users,
    title: 'New application received',
    body: 'David Adekunle applied for Backend Engineer.',
    time: '12 min ago',
  },
  {
    icon: Eye,
    title: 'Your listing is getting attention',
    body: 'Frontend Developer received 28 new views.',
    time: '1 hr ago',
  },
  {
    icon: CircleCheck,
    title: 'Application shortlisted',
    body: 'Blessing Eze was moved to shortlisted.',
    time: '4 hrs ago',
  },
];

function StatCard({ icon: Icon, label, value, detail, trend }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-green-200 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="w-10 h-10 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center">
          <Icon size={18} className="text-green-600" />
        </div>

        {trend && (
          <div className="flex items-center gap-1 text-xs font-semibold text-green-600">
            <TrendingUp size={13} />
            {trend}
          </div>
        )}
      </div>

      <div className="mt-5">
        <p className="text-2xl font-black text-gray-950 tracking-tight">
          {value}
        </p>
        <p className="text-sm font-semibold text-gray-800 mt-1">{label}</p>
        <p className="text-xs text-gray-400 mt-1">{detail}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const isOpen = status === 'Open';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
        isOpen
          ? 'bg-green-50 text-green-700 border border-green-100'
          : 'bg-gray-100 text-gray-500 border border-gray-200'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isOpen ? 'bg-green-500' : 'bg-gray-400'
        }`}
      />
      {status}
    </span>
  );
}

export default function EmployerPortal() {
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [activeNav, setActiveNav] = useState('Overview');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);

  const employerName = 'Emmanuel Oluwole';
  const companyName = 'Your Company';
  const initial = employerName.charAt(0).toUpperCase();

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.location.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === 'All' || job.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  const activeJobs = jobs.filter((job) => job.status === 'Open').length;
  const totalApplicants = jobs.reduce(
    (total, job) => total + job.applicants,
    0
  );
  const totalViews = jobs.reduce((total, job) => total + job.views, 0);

  const handleDelete = (id) => {
    setJobs((currentJobs) =>
      currentJobs.filter((job) => job.id !== id)
    );
    setOpenMenu(null);
  };

  const navItems = [
    {
      label: 'Overview',
      icon: LayoutDashboard,
    },
    {
      label: 'My Jobs',
      icon: BriefcaseBusiness,
      count: activeJobs,
    },
    {
      label: 'Applicants',
      icon: Users,
      count: totalApplicants,
    },
    {
      label: 'Analytics',
      icon: BarChart3,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f8f7] text-gray-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

        .employer-font {
          font-family: 'Plus Jakarta Sans', Inter, system-ui, sans-serif;
        }

        .dashboard-font {
          font-family: Inter, system-ui, sans-serif;
        }

        .portal-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }

        .portal-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }

        .portal-scrollbar::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 999px;
        }
      `}</style>

      <div className="dashboard-font flex min-h-screen">
        {/* ─────────────────────────────────────────────────────────────── */}
        {/* SIDEBAR                                                        */}
        {/* ─────────────────────────────────────────────────────────────── */}

        <aside
          className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] bg-[#090b09] text-white border-r border-white/[0.06] flex flex-col transition-transform duration-300 ${
            mobileMenuOpen
              ? 'translate-x-0'
              : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="h-20 px-6 flex items-center justify-between border-b border-white/[0.06]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-green-600 flex items-center justify-center">
                <BriefcaseBusiness size={18} className="text-white" />
              </div>

              <div>
                <p className="employer-font text-sm font-extrabold">
                  TalentHub<span className="text-green-500">NG</span>
                </p>
                <p className="text-[10px] text-gray-500 font-medium mt-0.5">
                  Employer Portal
                </p>
              </div>
            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-gray-500 hover:text-white"
            >
              <X size={19} />
            </button>
          </div>

          <div className="px-4 py-6">
            <p className="px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-600">
              Workspace
            </p>

            <nav className="space-y-1">
              {navItems.map(({ label, icon: Icon, count }) => {
                const active = activeNav === label;

                return (
                  <button
                    key={label}
                    onClick={() => {
                      setActiveNav(label);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      active
                        ? 'bg-green-600 text-white shadow-lg shadow-green-950/20'
                        : 'text-gray-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon size={17} />

                    <span className="flex-1 text-left">{label}</span>

                    {count !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          active
                            ? 'bg-white/15 text-white'
                            : 'bg-white/[0.06] text-gray-500'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <p className="px-3 mb-3 mt-9 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-600">
              Account
            </p>

            <nav className="space-y-1">
              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">
                <Building2 size={17} />
                Company profile
              </button>

              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">
                <Settings size={17} />
                Settings
              </button>

              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all" onClick={handleBackToHome}>
                <Building2 size={17} />
                Back to Dashboard
              </button>
            </nav>
          </div>

          <div className="mt-auto p-4 border-t border-white/[0.06]">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04]">
              <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center text-sm font-extrabold">
                {initial}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">
                  {employerName}
                </p>

                <div className="flex items-center gap-1 mt-0.5">
                  <ShieldCheck size={10} className="text-green-400" />
                  <span className="text-[10px] text-green-400 font-semibold">
                    Employer
                  </span>
                </div>
              </div>

              <button className="text-gray-600 hover:text-gray-300">
                <MoreHorizontal size={17} />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile backdrop */}
        {mobileMenuOpen && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            aria-label="Close menu"
          />
        )}

        {/* ─────────────────────────────────────────────────────────────── */}
        {/* MAIN                                                          */}
        {/* ─────────────────────────────────────────────────────────────── */}

        <main className="flex-1 min-w-0">
          {/* Top bar */}
          <header className="h-20 bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600"
              >
                <Menu size={18} />
              </button>

              <div>
                <p className="text-xs text-gray-400 font-medium">
                  Employer workspace
                </p>

                <h1 className="employer-font text-base sm:text-lg font-extrabold text-gray-950">
                  {activeNav}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button className="relative w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 transition-colors">
                <Bell size={17} />

                <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-green-500 rounded-full ring-2 ring-white" />
              </button>

              <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50">
                <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-bold">
                  {initial}
                </div>

                <span className="text-xs font-semibold text-gray-700">
                  {employerName}
                </span>

                <ChevronDown size={14} className="text-gray-400" />
              </button>
            </div>
          </header>

          <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-9">
            {/* ───────────────────────────────────────────────────────── */}
            {/* OVERVIEW HEADER                                          */}
            {/* ───────────────────────────────────────────────────────── */}

            <section className="mb-8">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-green-600">
                      Employer account active
                    </span>
                  </div>

                  <h2 className="employer-font text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-950">
                    Good to see you, {employerName.split(' ')[0]}.
                  </h2>

                  <p className="text-sm text-gray-500 mt-2 max-w-xl leading-relaxed">
                    Manage your listings, keep an eye on applicants, and find
                    the right people for your team from one place.
                    TalentHubNG is powered by Signup.com.ng, your Nigerian's number 1 HR Platform
                  </p>
                </div>

                <button
                  onClick={() => setActiveNav('Create Job')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-green-900/10"
                >
                  <Plus size={17} />
                  Create a job
                </button>
              </div>
            </section>

            {/* ───────────────────────────────────────────────────────── */}
            {/* STATS                                                    */}
            {/* ───────────────────────────────────────────────────────── */}

            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={BriefcaseBusiness}
                label="Active listings"
                value={activeJobs}
                detail="Currently accepting applications"
                trend="+1 this month"
              />

              <StatCard
                icon={Users}
                label="Total applicants"
                value={totalApplicants}
                detail="Across all your listings"
                trend="+18.4%"
              />

              <StatCard
                icon={Eye}
                label="Listing views"
                value={totalViews}
                detail="People who viewed your roles"
                trend="+12.8%"
              />

              <StatCard
                icon={BarChart3}
                label="Application rate"
                value="8.6%"
                detail="Views converted to applications"
                trend="+2.1%"
              />
            </section>

            {/* ───────────────────────────────────────────────────────── */}
            {/* MAIN GRID                                                 */}
            {/* ───────────────────────────────────────────────────────── */}

            <div className="grid xl:grid-cols-[minmax(0,1fr)_350px] gap-6">
              <section className="min-w-0">
                <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                  {/* Jobs heading */}
                  <div className="px-5 sm:px-6 py-5 border-b border-gray-100">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h3 className="employer-font text-base font-extrabold text-gray-950">
                          Your job listings
                        </h3>

                        <p className="text-xs text-gray-400 mt-1">
                          Manage everything you've posted.
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveNav('Create Job')}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-bold transition-colors"
                      >
                        <Plus size={14} />
                        Post a job
                      </button>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-2 mt-5">
                      <div className="relative flex-1">
                        <Search
                          size={15}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search your listings..."
                          className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-800 placeholder:text-gray-400 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-50 transition-all"
                        />
                      </div>

                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="h-10 px-3 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600 outline-none focus:border-green-400"
                      >
                        <option value="All">All listings</option>
                        <option value="Open">Open</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  </div>

                  {/* Desktop table */}
                  <div className="hidden md:block overflow-x-auto portal-scrollbar">
                    <table className="w-full min-w-[760px]">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/60">
                          <th className="text-left px-6 py-3 text-[10px] uppercase tracking-wider font-bold text-gray-400">
                            Job
                          </th>

                          <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider font-bold text-gray-400">
                            Status
                          </th>

                          <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider font-bold text-gray-400">
                            Applicants
                          </th>

                          <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider font-bold text-gray-400">
                            Views
                          </th>

                          <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider font-bold text-gray-400">
                            Posted
                          </th>

                          <th className="px-6 py-3" />
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {filteredJobs.map((job) => (
                          <tr
                            key={job.id}
                            className="group hover:bg-gray-50/70 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                                  <BriefcaseBusiness
                                    size={15}
                                    className="text-green-600"
                                  />
                                </div>

                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-gray-900 truncate max-w-[260px]">
                                    {job.title}
                                  </p>

                                  <div className="flex items-center gap-1 mt-1 text-[11px] text-gray-400">
                                    <MapPin size={10} />
                                    {job.location}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <StatusBadge status={job.status} />
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-1.5">
                                <Users size={13} className="text-gray-400" />
                                <span className="text-sm font-semibold text-gray-700">
                                  {job.applicants}
                                </span>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-1.5">
                                <Eye size={13} className="text-gray-400" />
                                <span className="text-sm font-semibold text-gray-700">
                                  {job.views}
                                </span>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <span className="text-xs text-gray-500">
                                {job.posted}
                              </span>
                            </td>

                            <td className="px-6 py-4 text-right relative">
                              <button
                                onClick={() =>
                                  setOpenMenu(
                                    openMenu === job.id ? null : job.id
                                  )
                                }
                                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors"
                              >
                                <MoreHorizontal size={17} />
                              </button>

                              {openMenu === job.id && (
                                <div className="absolute right-6 top-12 z-20 w-40 bg-white border border-gray-200 rounded-xl shadow-xl p-1.5 text-left">
                                  <button
                                    onClick={() => {
                                      setActiveNav('Edit Job');
                                      setOpenMenu(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                  >
                                    <PenLine size={13} />
                                    Edit listing
                                  </button>

                                  <button
                                    onClick={() => {
                                      setActiveNav('Applicants');
                                      setOpenMenu(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                  >
                                    <Users size={13} />
                                    View applicants
                                  </button>

                                  <button
                                    onClick={() => {
                                      setActiveNav('Analytics');
                                      setOpenMenu(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                  >
                                    <BarChart3 size={13} />
                                    View analytics
                                  </button>

                                  <div className="h-px bg-gray-100 my-1" />

                                  <button
                                    onClick={() => handleDelete(job.id)}
                                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50"
                                  >
                                    <Trash2 size={13} />
                                    Delete listing
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="md:hidden divide-y divide-gray-100">
                    {filteredJobs.map((job) => (
                      <div key={job.id} className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                              <BriefcaseBusiness
                                size={15}
                                className="text-green-600"
                              />
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-bold text-gray-900">
                                {job.title}
                              </p>

                              <p className="text-[11px] text-gray-400 mt-1">
                                {job.location}
                              </p>
                            </div>
                          </div>

                          <StatusBadge status={job.status} />
                        </div>

                        <div className="flex items-center gap-5 mt-4 pl-12">
                          <div>
                            <p className="text-xs font-bold text-gray-800">
                              {job.applicants}
                            </p>
                            <p className="text-[10px] text-gray-400">
                              Applicants
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-gray-800">
                              {job.views}
                            </p>
                            <p className="text-[10px] text-gray-400">
                              Views
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-bold text-gray-800">
                              {job.posted}
                            </p>
                            <p className="text-[10px] text-gray-400">
                              Posted
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2 mt-4 pl-12">
                          <button
                            onClick={() => setActiveNav('Edit Job')}
                            className="flex-1 h-9 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <PenLine size={12} />
                              Edit
                            </span>
                          </button>

                          <button
                            onClick={() => setActiveNav('Applicants')}
                            className="flex-1 h-9 rounded-lg bg-green-50 text-green-700 text-xs font-semibold hover:bg-green-100"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Users size={12} />
                              Applicants
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {filteredJobs.length === 0 && (
                    <div className="py-14 text-center px-6">
                      <div className="w-12 h-12 mx-auto rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center">
                        <Search size={18} className="text-gray-400" />
                      </div>

                      <h4 className="text-sm font-bold text-gray-800 mt-4">
                        No listings found
                      </h4>

                      <p className="text-xs text-gray-400 mt-1">
                        Try changing your search or filter.
                      </p>
                    </div>
                  )}

                  <div className="px-5 sm:px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                    <p className="text-[11px] text-gray-400">
                      Showing {filteredJobs.length} of {jobs.length} listings
                    </p>

                    <button
                      onClick={() => setActiveNav('My Jobs')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-green-600 hover:text-green-700"
                    >
                      View all
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </section>

              {/* ─────────────────────────────────────────────────────── */}
              {/* RIGHT COLUMN                                           */}
              {/* ─────────────────────────────────────────────────────── */}

              <aside className="space-y-6">
                {/* Quick actions */}
                <div className="bg-[#090b09] rounded-2xl p-5 text-white overflow-hidden relative">
                  <div className="absolute -right-12 -top-12 w-32 h-32 rounded-full bg-green-500/10 blur-2xl" />

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-green-400 font-bold">
                          Quick actions
                        </p>

                        <h3 className="employer-font text-base font-extrabold mt-1">
                          Keep hiring moving.
                        </h3>
                      </div>

                      <ZapIcon />
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-5">
                      <button
                        onClick={() => setActiveNav('Create Job')}
                        className="p-3 rounded-xl bg-green-600 hover:bg-green-500 text-left transition-colors"
                      >
                        <Plus size={16} />
                        <p className="text-xs font-bold mt-3">
                          Post a job
                        </p>
                      </button>

                      <button
                        onClick={() => setActiveNav('Applicants')}
                        className="p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-left transition-colors"
                      >
                        <Users size={16} className="text-green-400" />
                        <p className="text-xs font-bold mt-3">
                          Review applicants
                        </p>
                      </button>

                      <button
                        onClick={() => setActiveNav('Analytics')}
                        className="p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-left transition-colors"
                      >
                        <BarChart3 size={16} className="text-green-400" />
                        <p className="text-xs font-bold mt-3">
                          View analytics
                        </p>
                      </button>

                      <button className="p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-left transition-colors">
                        <Building2 size={16} className="text-green-400" />
                        <p className="text-xs font-bold mt-3">
                          Company profile
                        </p>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Applicant pipeline */}
                <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <h3 className="employer-font text-sm font-extrabold text-gray-950">
                        Recent applicants
                      </h3>

                      <p className="text-[11px] text-gray-400 mt-1">
                        Your latest candidate activity
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveNav('Applicants')}
                      className="text-green-600 hover:text-green-700"
                    >
                      <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {RECENT_APPLICANTS.map((applicant) => (
                      <button
                        key={applicant.id}
                        onClick={() => setActiveNav('Applicants')}
                        className="w-full text-left p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-[11px] font-bold text-gray-600 shrink-0">
                            {applicant.initials}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-gray-800 truncate">
                                {applicant.name}
                              </p>

                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                  applicant.status === 'New'
                                    ? 'bg-green-50 text-green-700'
                                    : applicant.status === 'Shortlisted'
                                      ? 'bg-blue-50 text-blue-600'
                                      : 'bg-gray-100 text-gray-500'
                                }`}
                              >
                                {applicant.status}
                              </span>
                            </div>

                            <p className="text-[10px] text-gray-400 truncate mt-1">
                              {applicant.role}
                            </p>

                            <p className="text-[9px] text-gray-400 mt-1">
                              {applicant.time}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setActiveNav('Applicants')}
                    className="w-full py-3.5 border-t border-gray-100 text-xs font-bold text-green-600 hover:bg-green-50/50 transition-colors"
                  >
                    View all applicants
                  </button>
                </div>

                {/* Activity */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="employer-font text-sm font-extrabold text-gray-950">
                        Activity
                      </h3>
                      <p className="text-[11px] text-gray-400 mt-1">
                        What's happening
                      </p>
                    </div>

                    <Clock3 size={16} className="text-gray-300" />
                  </div>

                  <div className="space-y-5">
                    {ACTIVITY.map(
                      ({ icon: Icon, title, body, time }, index) => (
                        <div
                          key={title}
                          className="relative flex items-start gap-3"
                        >
                          {index < ACTIVITY.length - 1 && (
                            <div className="absolute left-[15px] top-8 w-px h-8 bg-gray-100" />
                          )}

                          <div className="w-8 h-8 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center shrink-0 relative z-10">
                            <Icon
                              size={14}
                              className="text-green-600"
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-bold text-gray-800">
                              {title}
                            </p>

                            <p className="text-[10px] text-gray-400 leading-relaxed mt-1">
                              {body}
                            </p>

                            <p className="text-[9px] text-gray-300 mt-1.5">
                              {time}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </aside>
            </div>

            {/* ───────────────────────────────────────────────────────── */}
            {/* LOWER INSIGHT                                            */}
            {/* ───────────────────────────────────────────────────────── */}

            <section className="mt-6">
              <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
                      <TrendingUp size={19} className="text-green-600" />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-green-600">
                        Hiring insight
                      </p>

                      <h3 className="employer-font text-sm sm:text-base font-extrabold text-gray-950 mt-1">
                        Your listings are attracting candidates.
                      </h3>

                      <p className="text-xs text-gray-500 mt-1.5 leading-relaxed max-w-2xl">
                        Your open roles have received more views this week.
                        Keep your requirements clear and respond quickly to
                        strong applicants to keep the pipeline moving.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveNav('Analytics')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 hover:border-green-300 hover:bg-green-50 text-gray-700 hover:text-green-700 rounded-xl text-xs font-bold transition-all shrink-0"
                  >
                    Explore analytics
                    <ArrowRightIcon />
                  </button>
                </div>
              </div>
            </section>

            {/* Footer */}
            <footer className="mt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-gray-400">
              <p>
                TalentHub, Powered by Signup.com.ng Employer Portal · Manage your hiring workspace
              </p>

              <div className="flex items-center gap-4">
                <button className="hover:text-gray-700 transition-colors">
                  Help
                </button>
                <button className="hover:text-gray-700 transition-colors">
                  Privacy
                </button>
                <button className="hover:text-gray-700 transition-colors">
                  Terms
                </button>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function ZapIcon() {
  return (
    <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center">
      <TrendingUp size={15} className="text-green-400" />
    </div>
  );
}

function ArrowRightIcon() {
  return <ChevronRight size={14} />;
}