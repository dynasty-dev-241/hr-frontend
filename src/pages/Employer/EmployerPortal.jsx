import React, { useMemo, useState, useEffect } from 'react';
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
  Search,
  Settings,
  Trash2,
  TrendingUp,
  UserRound,
  X,
  Menu,
  LogOut,
  ShieldCheck,
  MapPin,
  CalendarDays,
  ExternalLink,
  RefreshCw,
  Plus,
  Users,
  Pencil,
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  Inbox
} from 'lucide-react';
import { handleBackToHome } from '../../utils/AuthenticationUtilities';
import { useNavigate } from 'react-router-dom';
import EmployerPortalSideNavRight from './EmployerPortalSideNavRight';
import formatTimeAgo from '../../utils/FormatTimeAgo';
import EmployerAnalytics from './EmployerAnalytics';

const BASE_URL = import.meta.env.VITE_BASE_URL;

// ─────────────────────────────────────────────────────────────────
// Status → visual mapping for applications. Reuses the palette
// already used elsewhere in this file (green/emerald, zinc, red,
// blue) instead of introducing new colors.
// ─────────────────────────────────────────────────────────────────
const APPLICATION_STATUS_META = {
  applied: {
    label: 'Applied',
    badge: 'bg-blue-50 text-blue-700 border border-blue-100',
    icon: Users,
  },
  under_review: {
    label: 'Under review',
    badge: 'bg-zinc-100 text-zinc-600 border border-zinc-200',
    icon: Eye,
  },
  shortlisted: {
    label: 'Shortlisted',
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    icon: CircleCheck,
  },
  invited: {
    label: 'Invited',
    badge: 'bg-green-50 text-green-700 border border-green-100',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    badge: 'bg-red-50 text-red-600 border border-red-100',
    icon: AlertCircle,
  },
  withdrawn: {
    label: 'Withdrawn',
    badge: 'bg-zinc-100 text-zinc-400 border border-zinc-200',
    icon: X,
  },
};

const ACTIVITY_COPY = {
  applied: (applicantName, jobTitle) => ({
    title: 'New application received',
    body: `${applicantName} applied for ${jobTitle}.`,
  }),
  under_review: (applicantName, jobTitle) => ({
    title: 'Application under review',
    body: `${applicantName}'s application for ${jobTitle} is being reviewed.`,
  }),
  shortlisted: (applicantName) => ({
    title: 'Application shortlisted',
    body: `${applicantName} was moved to shortlisted.`,
  }),
  invited: (applicantName, jobTitle) => ({
    title: 'Candidate invited',
    body: `${applicantName} was invited for ${jobTitle}.`,
  }),
  rejected: (applicantName) => ({
    title: 'Application rejected',
    body: `${applicantName}'s application was rejected.`,
  }),
  withdrawn: (applicantName) => ({
    title: 'Application withdrawn',
    body: `${applicantName} withdrew their application.`,
  }),
};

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
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${isOpen
        ? 'bg-green-50 text-green-700 border border-green-100'
        : 'bg-gray-100 text-gray-500 border border-gray-200'
        }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-green-500' : 'bg-gray-400'
          }`}
      />

      {status}
    </span>
  );
}

function ApplicationStatusBadge({ status }) {
  const meta = APPLICATION_STATUS_META[status] || APPLICATION_STATUS_META.applied;
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${meta.badge}`}
    >
      <Icon size={11} />
      {meta.label}
    </span>
  );
}

function initialsFromName(name) {
  if (!name) return '—';

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function EmployerPortal({ currentUser }) {  
  // const [currentUser, setCurrentUser] = useState(null);
  // const [userLoading, setUserLoading] = useState(true);
  // const [error, setError] = useState('');

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState('');

  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(true);
  const [applicationsError, setApplicationsError] = useState('');
  const [applicantSearch, setApplicantSearch] = useState('');
  const [applicantStatusFilter, setApplicantStatusFilter] = useState('All');

  const [activeNav, setActiveNav] = useState('Overview');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [deletingJob, setDeletingJob] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  // const [accessStatus, setAccessStatus] = useState('checking');

  const navigate = useNavigate();

  // useEffect(() => {
  //   const fetchAuthenticatedUser = async () => {
  //     try {
  //       setUserLoading(true);
  //       setError('');

  //       const response = await fetch(
  //         `${BASE_URL}/auth/me`,
  //         {
  //           method: 'GET',
  //           credentials: 'include',
  //         }
  //       );

  //       const data = await response.json();

  //       if (!response.ok) {
  //         throw new Error(data?.message || 'Unable to fetch your account information.');
  //       }

  //       setCurrentUser(data.user);
  //     } catch (error) {
  //       console.error('Error fetching authenticated user:', error);

  //       setError(
  //         error.message || 'Unable to load your account information.'
  //       );
  //     } finally {
  //       setUserLoading(false);
  //     }
  //   };

  //   fetchAuthenticatedUser();
  // }, []);


  useEffect(() => {
    let cancelled = false;

    // const checkEmployerAccess = async () => {
    //   try {
    //     setUserLoading(true);
    //     setError('');
    //     setAccessStatus('checking');

    //     const response = await fetch(`${BASE_URL}/auth/me`, {
    //       method: 'GET',
    //       credentials: 'include',
    //     });

    //     const data = await response.json();

    //     if (!response.ok) {
    //       throw new Error(
    //         data?.message || 'Unable to verify your account.'
    //       );
    //     }

    //     const user = data.user;

    //     if (!user) {
    //       throw new Error('Unable to identify your account.');
    //     }

    //     if (cancelled) return;

    //     setCurrentUser(user);

    //     // Adjust this property if your API uses a different
    //     // field for the user's role.
    //     const roles = user.roles

    //     console.log(roles)

    //     roles.forEach(role => {
    //       if (role === 'employer') {
    //         console.log(role)
    //         setAccessStatus('allowed');
    //       } else {
    //         setAccessStatus('denied');
    //       }
    //     });



    //   } catch (err) {
    //     if (cancelled) return;

    //     console.error('Employer access check failed:', err);
    //     setError(err.message || 'Unable to verify your account.');
    //     setAccessStatus('error');
    //   } finally {
    //     if (!cancelled) {
    //       setUserLoading(false);
    //     }
    //   }
    // };

    // checkEmployerAccess();

    return () => {
      cancelled = true;
    };
  }, []);


  const displayEmployerName = currentUser?.fullName || 'employer-name';
  const initial = displayEmployerName.charAt(0).toUpperCase();

  const fetchUserJobs = async () => {
    try {
      setLoadingJobs(true);
      setJobsError('');

      const response = await fetch(
        `${BASE_URL}/jobs/user-defined-jobs-with-counts`,
        { method: 'GET', credentials: 'include' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || 'Unable to fetch your jobs.'
          // navigate("/dashboard/become-employer")
        );
      }


      setJobs(data.data);
    } catch (error) {
      console.error('Error fetching user-created jobs:', error);

      setJobsError(
        error.message || 'Unable to load your jobs.'
      );
    } finally {
      setLoadingJobs(false);
    }
  };

  // ── Applicants across every job this employer owns ──
  const fetchEmployerApplications = async () => {
    try {
      setLoadingApplications(true);
      setApplicationsError('');

      const response = await fetch(
        `${BASE_URL}/applications/employer/mine`,
        { method: 'GET', credentials: 'include' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || 'Unable to fetch your applicants.'
        );
      }

      setApplications(Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error('Error fetching employer applications:', error);

      setApplicationsError(
        error.message || 'Unable to load your applicants.'
      );
    } finally {
      setLoadingApplications(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const response = await fetch(`${BASE_URL}/notifications/mine`, {
        method: 'GET',
        credentials: 'include',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || 'Unable to fetch notifications.');
      setNotifications(data.data);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await fetch(`${BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PATCH',
        credentials: 'include',
      });
      setNotifications((current) =>
        current.map((n) => (n._id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      await fetch(`${BASE_URL}/notifications/read-all`, {
        method: 'PATCH',
        credentials: 'include',
      });
      setNotifications((current) => current.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // useEffect(() => {
  //   fetchUserJobs();
  //   fetchEmployerApplications();
  //   fetchNotifications();
  // }, []);


  // useEffect(() => {
  //   if (accessStatus !== 'allowed') return;

  //   fetchUserJobs();
  //   fetchEmployerApplications();
  //   fetchNotifications();
  // }, [accessStatus]);

  useEffect(() => {
  fetchUserJobs();
  fetchEmployerApplications();
  fetchNotifications();
}, []);


  // useEffect(() => {
  //   if (accessStatus !== 'denied') return;

  //   const redirectTimer = setTimeout(() => {
  //     navigate('/dashboard/become-employer', {
  //       replace: true,
  //     });
  //   }, 2000);

  //   return () => clearTimeout(redirectTimer);
  // }, [accessStatus, navigate]);


  // if (accessStatus === 'checking') {
  //   return (
  //     <div className="min-h-screen bg-[#f7f8f7] flex items-center justify-center px-6">
  //       <div className="text-center">
  //         <div className="mx-auto h-12 w-12 rounded-2xl bg-green-50
  //         flex items-center justify-center">
  //           <BriefcaseBusiness className="text-green-700" size={24} />
  //         </div>

  //         <div className="mx-auto mt-5 h-6 w-6 rounded-full border-2
  //         border-green-600 border-t-transparent animate-spin" />

  //         <h2 className="mt-4 text-lg font-bold text-gray-950">
  //           Preparing your workspace
  //         </h2>

  //         <p className="mt-2 text-sm text-gray-500">
  //           Verifying your employer access...
  //         </p>
  //       </div>
  //     </div>
  //   );
  // }

  // if (accessStatus === 'denied') {
  //   return (
  //     <div className="min-h-screen bg-[#f7f8f7] flex items-center
  //     justify-center px-6 py-12">
  //       <div className="w-full max-w-lg rounded-3xl border
  //       border-gray-200 bg-white p-8 sm:p-10 text-center shadow-sm">

  //         <div className="mx-auto flex h-16 w-16 items-center
  //         justify-center rounded-2xl bg-green-50">
  //           <BriefcaseBusiness size={30} className="text-green-700" />
  //         </div>

  //         <p className="mt-6 text-xs font-bold uppercase
  //         tracking-[0.18em] text-green-700">
  //           Your next opportunity
  //         </p>

  //         <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold
  //         tracking-tight text-gray-950">
  //           You're not an employer yet.
  //         </h1>

  //         <p className="mt-4 text-sm leading-7 text-gray-500">
  //           Don't worry, we've got you covered! You're just one
  //           step away from unlocking your employer workspace.
  //           Let's get you started on becoming an employer.
  //         </p>

  //         <div className="mt-7 flex items-center justify-center gap-2
  //         text-sm font-semibold text-green-700">
  //           <span className="h-2 w-2 rounded-full bg-green-600
  //           animate-pulse" />
  //           Taking you to the employer registration page...
  //         </div>

  //         <div className="mt-6 h-1.5 overflow-hidden rounded-full
  //         bg-green-50">
  //           <div className="h-full w-full origin-left rounded-full
  //           bg-green-600 animate-pulse" />
  //         </div>

  //         <button
  //           type="button"
  //           onClick={() =>
  //             navigate('/dashboard/become-employer', {
  //               replace: true,
  //             })
  //           }
  //           className="mt-7 w-full rounded-xl bg-green-700 px-5
  //           py-3.5 text-sm font-bold text-white transition
  //           hover:bg-green-800"
  //         >
  //           Become an employer
  //         </button>
  //       </div>
  //     </div>
  //   );
  // }

  // if (accessStatus === 'error') {
  //   return (
  //     <div className="min-h-screen bg-[#f7f8f7] flex items-center
  //     justify-center px-6">
  //       <div className="max-w-md text-center">
  //         <h2 className="text-xl font-bold text-gray-950">
  //           We couldn't verify your access
  //         </h2>

  //         <p className="mt-3 text-sm leading-6 text-gray-500">
  //           {error || 'Please try again in a moment.'}
  //         </p>

  //         <button
  //           type="button"
  //           onClick={() => window.location.reload()}
  //           className="mt-6 rounded-xl bg-green-700 px-5 py-3
  //           text-sm font-bold text-white hover:bg-green-800"
  //         >
  //           Try again
  //         </button>
  //       </div>
  //     </div>
  //   );
  // }

  // if (accessStatus === 'allowed') {
  //   navigate("/employer")
  // }




  const sortedJobs = [...jobs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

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

  const activeJobs = jobs.filter((job) => job.status === 'opened').length;

  const totalApplicants = jobs.reduce(
    (total, job) => total + (job.applicantCount || 0),
    0
  );
  const totalViews = jobs.reduce((total, job) => total + (job.views || 0), 0);

  // ── Derived, real "recent applicants" list (replaces RECENT_APPLICANTS) ──
  const sortedApplications = useMemo(() => {
    return [...applications].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [applications]);

  const recentApplicants = useMemo(() => {
    return sortedApplications.slice(0, 4).map((app) => ({
      id: app._id,
      name: app.applicant?.fullName || 'Unknown applicant',
      role: app.job?.title || 'Unknown role',
      time: app.createdAt ? formatTimeAgo(app.createdAt) : '',
      initials: initialsFromName(app.applicant?.fullName),
      status: (APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.applied).label,
    }));
  }, [sortedApplications]);

  // ── Derived, real activity feed (replaces ACTIVITY) ──
  const recentActivity = useMemo(() => {
    const events = [];

    applications.forEach((app) => {
      const applicantName = app.applicant?.fullName || 'An applicant';
      const jobTitle = app.job?.title || 'a role';
      const history = Array.isArray(app.statusHistory) && app.statusHistory.length > 0
        ? app.statusHistory
        : [{ status: app.status || 'applied', changedAt: app.createdAt }];

      history.forEach((entry) => {
        const copyFn = ACTIVITY_COPY[entry.status];
        if (!copyFn) return;

        const { title, body } = copyFn(applicantName, jobTitle);
        const meta = APPLICATION_STATUS_META[entry.status] || APPLICATION_STATUS_META.applied;

        events.push({
          icon: meta.icon,
          title,
          body,
          time: entry.changedAt ? formatTimeAgo(entry.changedAt) : '',
          sortDate: entry.changedAt ? new Date(entry.changedAt) : new Date(0),
        });
      });
    });

    return events
      .sort((a, b) => b.sortDate - a.sortDate)
      .slice(0, 3);
  }, [applications]);

  // ── Applicants tab filtering ──
  const filteredApplications = useMemo(() => {
    return sortedApplications.filter((app) => {
      const applicantName = (app.applicant?.fullName || '').toLowerCase();
      const jobTitle = (app.job?.title || '').toLowerCase();
      const query = applicantSearch.toLowerCase();

      const matchesSearch =
        applicantName.includes(query) || jobTitle.includes(query);

      const matchesStatus =
        applicantStatusFilter === 'All' || app.status === applicantStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [sortedApplications, applicantSearch, applicantStatusFilter]);

  const handleDeleteJob = async () => {
    if (!deletingJob) return;

    try {
      setDeleteLoading(true);

      const jobId =
        deletingJob._id || deletingJob.id;

      const response = await fetch(
        `${BASE_URL}/jobs/delete-job?jobId=${jobId}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Unable to delete this job.'
        );
      }

      setJobs((currentJobs) =>
        currentJobs.filter(
          (job) =>
            (job._id || job.id) !== jobId
        )
      );

      setDeletingJob(null);

    } catch (error) {
      console.error(
        'Delete job error:',
        error
      );

      setJobsError(
        error.message ||
        'Unable to delete this job.'
      );
    } finally {
      setDeleteLoading(false);
    }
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
      count: applications.length,
    },
    {
      label: 'Analytics',
      icon: BarChart3,
    },
  ];

  // ─────────────────────────────────────────────────────────────
  // Shared jobs-list block — used by both the "Overview" grid
  // and the standalone "My Jobs" tab, so the ~150 lines of
  // loading/error/empty/list states aren't duplicated.
  // ─────────────────────────────────────────────────────────────
  const renderJobsListSection = () => (
    <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-zinc-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-lg font-bold text-zinc-950">
            Your job listings
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Manage the positions you've published.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUserJobs}
          disabled={loadingJobs}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loadingJobs ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {loadingJobs && (
        <div className="divide-y divide-zinc-100">
          {[1, 2, 3].map((item) => (
            <div key={item} className="animate-pulse px-5 py-6 sm:px-6">
              <div className="flex gap-4">
                <div className="h-11 w-11 shrink-0 rounded-xl bg-zinc-100" />
                <div className="min-w-0 flex-1">
                  <div className="h-4 w-2/5 rounded bg-zinc-100" />
                  <div className="mt-3 h-3 w-1/3 rounded bg-zinc-100" />
                  <div className="mt-3 h-3 w-1/4 rounded bg-zinc-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loadingJobs && jobsError && (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertCircle size={22} />
          </div>

          <h3 className="mt-4 font-semibold text-zinc-950">
            Couldn't load your jobs
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
            {jobsError}
          </p>

          <button
            type="button"
            onClick={fetchUserJobs}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      )}

      {!loadingJobs && !jobsError && jobs.length === 0 && (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <BriefcaseBusiness size={28} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-zinc-950">
            No jobs posted yet
          </h3>

          <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
            You haven't created a job listing yet. Create your first
            listing and start finding the right candidates.
          </p>

          <button
            type="button"
            onClick={() => navigate('/employer/create-job')}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-emerald-400"
          >
            <Plus size={18} />
            Create your first job
          </button>
        </div>
      )}

      {!loadingJobs && !jobsError && jobs.length > 0 && (
        <div className="divide-y divide-zinc-100">
          {sortedJobs.map((job) => (
            <article
              key={job._id || job.id}
              className="px-5 py-6 transition hover:bg-zinc-50/70 sm:px-6"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <BriefcaseBusiness size={20} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-bold text-zinc-950">
                        {job.title}
                      </h3>

                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 size={12} />
                        Published
                      </span>

                      {Date.now() - new Date(job.createdAt).getTime() < 86400000 && (
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          New
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-500">
                      {job.company_name && (
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 size={14} />
                          {job.company_name}
                        </span>
                      )}

                      {job.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={14} />
                          {job.location}
                        </span>
                      )}

                      {job.workplaceType && (
                        <span className="capitalize">{job.workplaceType}</span>
                      )}

                      {job.employmentType && <span>{job.employmentType}</span>}

                      {job.createdAt && (
                        <span
                          className="inline-flex items-center gap-1.5"
                          title={new Date(job.createdAt).toLocaleString()}
                        >
                          <Clock size={14} />
                          {formatTimeAgo(job.createdAt)}
                        </span>
                      )}

                      {job.status && (
                        <span className="inline-flex items-center gap-1.5">
                          This job is currently {job.status}
                        </span>
                      )}

                      {job.applicantCount !== undefined && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={14} />
                          {job.applicantCount} applicant{job.applicantCount === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>

                    {Array.isArray(job.tags) && job.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.tags.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600"
                          >
                            {tag}
                          </span>
                        ))}

                        {job.tags.length > 5 && (
                          <span className="px-1 py-1 text-xs text-zinc-400">
                            +{job.tags.length - 5} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/employer/applicants/${job._id || job.id}`)}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100"
                  >
                    <Users size={15} />
                    Applicants
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/employer/edit-job/${job._id || job.id}`, {
                        state: { job },
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingJob(job)}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );

  // ─────────────────────────────────────────────────────────────
  // Applicants tab — cross-job list, backed by
  // GET /applications/employer/mine
  // ─────────────────────────────────────────────────────────────
  const renderApplicantsSection = () => (
    <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-zinc-100 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-zinc-950">
              All applicants
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Everyone who has applied across your job listings.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchEmployerApplications}
            disabled={loadingApplications}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingApplications ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={applicantSearch}
              onChange={(event) => setApplicantSearch(event.target.value)}
              placeholder="Search by applicant name or job title"
              className="w-full rounded-xl border border-zinc-200 py-2.5 pl-10 pr-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-green-300 focus:outline-none focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={applicantStatusFilter}
            onChange={(event) => setApplicantStatusFilter(event.target.value)}
            className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-semibold text-zinc-700 focus:border-green-300 focus:outline-none focus:ring-2 focus:ring-green-100"
          >
            <option value="All">All statuses</option>
            {Object.entries(APPLICATION_STATUS_META).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingApplications && (
        <div className="divide-y divide-zinc-100">
          {[1, 2, 3].map((item) => (
            <div key={item} className="animate-pulse px-5 py-6 sm:px-6">
              <div className="flex gap-4">
                <div className="h-11 w-11 shrink-0 rounded-full bg-zinc-100" />
                <div className="min-w-0 flex-1">
                  <div className="h-4 w-1/3 rounded bg-zinc-100" />
                  <div className="mt-3 h-3 w-1/4 rounded bg-zinc-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loadingApplications && applicationsError && (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertCircle size={22} />
          </div>

          <h3 className="mt-4 font-semibold text-zinc-950">
            Couldn't load your applicants
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
            {applicationsError}
          </p>

          <button
            type="button"
            onClick={fetchEmployerApplications}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      )}

      {!loadingApplications && !applicationsError && applications.length === 0 && (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Inbox size={28} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-zinc-950">
            No applicants yet
          </h3>

          <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
            Once job seekers start applying to your listings, they'll show up here.
          </p>
        </div>
      )}

      {!loadingApplications && !applicationsError && applications.length > 0 && filteredApplications.length === 0 && (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500">
            <Search size={26} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-zinc-950">
            No matches
          </h3>

          <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
            Try a different search term or clear the status filter.
          </p>
        </div>
      )}

      {!loadingApplications && !applicationsError && filteredApplications.length > 0 && (
        <div className="divide-y divide-zinc-100">
          {filteredApplications.map((app) => {
            const applicantName = app.applicant?.fullName || 'Unknown applicant';
            const jobTitle = app.job?.title || 'Unknown role';

            return (
              <article
                key={app._id}
                className="flex flex-col gap-4 px-5 py-5 transition hover:bg-zinc-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-600 text-sm font-extrabold text-white">
                    {initialsFromName(applicantName)}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-bold text-zinc-950">
                        {applicantName}
                      </h3>
                      <ApplicationStatusBadge status={app.status} />
                      {app.contactRevealed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
                          <Mail size={10} />
                          Contact revealed
                        </span>
                      )}
                    </div>

                    <p className="mt-1 truncate text-sm text-zinc-500">
                      Applied for <span className="font-medium text-zinc-700">{jobTitle}</span>
                      {app.createdAt && (
                        <span className="text-zinc-400"> · {formatTimeAgo(app.createdAt)}</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/employer/applicants/${app.job?._id || app.job}`)
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
                  >
                    <Eye size={15} />
                    View
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );

  const renderAnalyticsSection = () => (
    <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm px-6 py-16">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600">
          <BarChart3 size={28} />
        </div>

        <h3 className="mt-5 text-lg font-bold text-zinc-950">
          Analytics is on the way
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
          Listing views, application rates, and hiring trends will show up
          here once analytics tracking is wired in.
        </p>
      </div>
    </section>
  );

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
        {/* SIDEBAR */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] bg-[#090b09] text-white border-r border-white/[0.06] flex flex-col transition-transform duration-300 ${mobileMenuOpen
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
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${active
                      ? 'bg-green-600 text-white shadow-lg shadow-green-950/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/[0.05]'
                      }`}
                  >
                    <Icon size={17} />
                    <span className="flex-1 text-left">{label}</span>

                    {count !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${active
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
              {/* <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">
                <Building2 size={17} />
                Company profile
              </button> */}

              {/* <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">
                <Settings size={17} />
                Settings
              </button> */}

              <button
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all"
                onClick={handleBackToHome}
              >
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
                  {displayEmployerName}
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

        {mobileMenuOpen && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            aria-label="Close menu"
          />
        )}

        {/* MAIN */}
        <main className="flex-1 min-w-0">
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
              {/* <button className="relative w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 transition-colors">
                <Bell size={17} />
                <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-green-500 rounded-full ring-2 ring-white" />
              </button> */}

              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen((open) => !open)}
                  className="relative w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 transition-colors"
                >
                  <Bell size={17} />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-green-500 rounded-full ring-2 ring-white" />
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-zinc-200 bg-white shadow-xl z-40 overflow-hidden">
                    {/* <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100">
                      <p className="text-sm font-bold text-zinc-950">Notifications</p>
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-bold text-green-600">{unreadCount} unread</span>
                      )}
                    </div> */}

                    <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100">
                      <p className="text-sm font-bold text-zinc-950">Notifications</p>

                      <div className="flex items-center gap-3">
                        {unreadCount > 0 && (
                          <span className="text-[10px] font-bold text-green-600">{unreadCount} unread</span>
                        )}

                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllAsRead}
                            className="text-[11px] font-semibold text-zinc-500 hover:text-green-600 transition-colors"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-80 overflow-y-auto portal-scrollbar">
                      {loadingNotifications && (
                        <p className="px-4 py-6 text-sm text-zinc-400 text-center">Loading…</p>
                      )}

                      {!loadingNotifications && notifications.length === 0 && (
                        <p className="px-4 py-6 text-sm text-zinc-400 text-center">No notifications yet.</p>
                      )}

                      {/* {!loadingNotifications && notifications.map((n) => (
                        <button
                          key={n._id}
                          onClick={() => !n.read && handleMarkAsRead(n._id)}
                          className={`w-full text-left px-4 py-3 border-b border-zinc-50 hover:bg-zinc-50 transition ${n.read ? '' : 'bg-green-50/40'
                            }`}
                        >
                          <p className="text-sm text-zinc-800 leading-snug">{n.message}</p>
                          <p className="text-[11px] text-zinc-400 mt-1">{formatTimeAgo(n.createdAt)}</p>
                        </button>
                      ))} */}

                      {!loadingNotifications && notifications.map((n) => (
                        <button
                          key={n._id}
                          onClick={() => !n.read && handleMarkAsRead(n._id)}
                          title={n.read ? undefined : 'Click to mark as read'}
                          className={`w-full flex items-start gap-3 text-left px-4 py-3 border-b border-zinc-50 hover:bg-zinc-50 transition ${n.read ? '' : 'bg-green-50/40 cursor-pointer'
                            }`}
                        >
                          <span className="mt-1.5 shrink-0">
                            {n.read ? (
                              <CheckCircle2 size={14} className="text-zinc-300" />
                            ) : (
                              <span className="block w-2 h-2 rounded-full bg-green-500" />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm text-zinc-800 leading-snug">{n.message}</p>
                            <p className="text-[11px] text-zinc-400 mt-1">{formatTimeAgo(n.createdAt)}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50">
                <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-bold">
                  {initial}
                </div>

                <span className="text-xs font-semibold text-gray-700">
                  {displayEmployerName}
                </span>

                <ChevronDown size={14} className="text-gray-400" />
              </button>
            </div>
          </header>

          <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-9">

            {/* Full hero + stats only on Overview */}
            {activeNav === 'Overview' && (
              <>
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
                        Good to see you, {displayEmployerName.split(' ')[0]}.
                      </h2>

                      <p className="text-sm text-gray-500 mt-2 max-w-xl leading-relaxed">
                        Manage your listings, keep an eye on applicants, and find
                        the right people for your team from one place.
                        TalentHubNG is powered by Signup.com.ng, Nigerian's number 1 HR Platform
                      </p>
                    </div>

                    <button
                      onClick={() => navigate('/employer/create-job')}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-green-900/10"
                    >
                      <Plus size={17} />
                      Create a job
                    </button>
                  </div>
                </section>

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
                    value={applications.length || totalApplicants}
                    detail="Across all your listings"
                    trend="+18.4%"
                  />

                  <StatCard
                    icon={Eye}
                    label="Listing views"
                    value={totalViews || 0}
                    detail="People who viewed your roles"
                    trend="+12.8%"
                  />
                </section>

                {/* <div className="grid xl:grid-cols-[minmax(0,1fr)_350px] gap-6">
                  {renderJobsListSection()}
                  <EmployerPortalSideNavRight
                    recentApplicants={recentApplicants}
                    activity={recentActivity}
                  />
                </div> */}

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
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* My Jobs tab */}
            {activeNav === 'My Jobs' && (
              <section className="mb-8">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
                  <div>
                    <h2 className="employer-font text-xl sm:text-2xl font-extrabold tracking-tight text-gray-950">
                      My jobs
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Every listing you've published, in one place.
                    </p>
                  </div>

                  <button
                    onClick={() => navigate('/employer/create-job')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-green-900/10 shrink-0"
                  >
                    <Plus size={17} />
                    Create a job
                  </button>
                </div>

                {renderJobsListSection()}
              </section>
            )}

            {/* Applicants tab */}
            {activeNav === 'Applicants' && (
              <section className="mb-8">
                <div className="mb-6">
                  <h2 className="employer-font text-xl sm:text-2xl font-extrabold tracking-tight text-gray-950">
                    Applicants
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Everyone who has applied to any of your listings.
                  </p>
                </div>

                {renderApplicantsSection()}
              </section>
            )}

            {/* Analytics tab */}
            {activeNav === 'Analytics' && (
              <section className="mb-8">
                <div className="mb-6">
                  <h2 className="employer-font text-xl sm:text-2xl font-extrabold tracking-tight text-gray-950">
                    Analytics
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Track how your listings are performing.
                  </p>
                </div>

                {<EmployerAnalytics />}
                {/* {renderAnalyticsSection()} */}
              </section>
            )}

            {deletingJob && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
                <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Trash2 size={21} />
                  </div>

                  <h2 className="mt-5 text-xl font-bold text-zinc-950">
                    Delete this job?
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    You're about to permanently delete
                    <span className="font-semibold text-zinc-800"> {deletingJob.title}</span>.
                    This action cannot be undone.
                  </p>

                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setDeletingJob(null)}
                      disabled={deleteLoading}
                      className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleDeleteJob}
                      disabled={deleteLoading}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deleteLoading ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Deleting...
                        </>
                      ) : (
                        <>
                          <Trash2 size={16} />
                          Delete job
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <footer className="mt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-gray-400">
              <p>
                TalentHub, Powered by Signup.com.ng Employer Portal · Manage your hiring workspace
              </p>

              <div className="flex items-center gap-4">
                <button className="hover:text-gray-700 transition-colors">Help</button>
                <button className="hover:text-gray-700 transition-colors">Privacy</button>
                <button className="hover:text-gray-700 transition-colors">Terms</button>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}



// import React, { useMemo, useState, useEffect } from 'react';
// import {
//   ArrowUpRight,
//   BarChart3,
//   Bell,
//   BriefcaseBusiness,
//   Building2,
//   ChevronDown,
//   ChevronRight,
//   CircleCheck,
//   Clock3,
//   Eye,
//   FileText,
//   LayoutDashboard,
//   MoreHorizontal,
//   PenLine,
//   Search,
//   Settings,
//   Trash2,
//   TrendingUp,
//   UserRound,
//   X,
//   Menu,
//   LogOut,
//   ShieldCheck,
//   MapPin,
//   CalendarDays,
//   ExternalLink,
//   RefreshCw,
//   Plus,
//   Users,
//   Pencil,
//   AlertCircle,
//   CheckCircle2,
//   Clock
// } from 'lucide-react';
// import { handleBackToHome } from '../../utils/AuthenticationUtilities';
// import { useNavigate } from 'react-router-dom';
// import EmployerPortalSideNavRight from './EmployerPortalSideNavRight';
// import formatTimeAgo from '../../utils/FormatTimeAgo';

// const RECENT_APPLICANTS = [
//   {
//     id: 1,
//     name: 'David Adekunle',
//     role: 'Backend Engineer (Node.js)',
//     time: '12 min ago',
//     initials: 'DA',
//     status: 'New',
//   },
//   {
//     id: 2,
//     name: 'Sarah Ibrahim',
//     role: 'Frontend Developer',
//     time: '48 min ago',
//     initials: 'SI',
//     status: 'Review',
//   },
//   {
//     id: 3,
//     name: 'Michael Okoro',
//     role: 'Corporate Driver',
//     time: '2 hrs ago',
//     initials: 'MO',
//     status: 'Review',
//   },
//   {
//     id: 4,
//     name: 'Blessing Eze',
//     role: 'Backend Engineer (Node.js)',
//     time: '4 hrs ago',
//     initials: 'BE',
//     status: 'Shortlisted',
//   },
// ];

// const ACTIVITY = [
//   {
//     icon: Users,
//     title: 'New application received',
//     body: 'David Adekunle applied for Backend Engineer.',
//     time: '12 min ago',
//   },
//   {
//     icon: Eye,
//     title: 'Your listing is getting attention',
//     body: 'Frontend Developer received 28 new views.',
//     time: '1 hr ago',
//   },
//   {
//     icon: CircleCheck,
//     title: 'Application shortlisted',
//     body: 'Blessing Eze was moved to shortlisted.',
//     time: '4 hrs ago',
//   },
// ];

// const BASE_URL = import.meta.env.VITE_BASE_URL;


// function StatCard({ icon: Icon, label, value, detail, trend }) {
//   return (
//     <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-green-200 transition-colors">
//       <div className="flex items-start justify-between gap-4">
//         <div className="w-10 h-10 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center">
//           <Icon size={18} className="text-green-600" />
//         </div>

//         {trend && (
//           <div className="flex items-center gap-1 text-xs font-semibold text-green-600">
//             <TrendingUp size={13} />
//             {trend}
//           </div>
//         )}
//       </div>

//       <div className="mt-5">
//         <p className="text-2xl font-black text-gray-950 tracking-tight">
//           {value}
//         </p>
//         <p className="text-sm font-semibold text-gray-800 mt-1">{label}</p>
//         <p className="text-xs text-gray-400 mt-1">{detail}</p>
//       </div>
//     </div>
//   );
// }

// function StatusBadge({ status }) {
//   const isOpen = status === 'Open';

//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${isOpen
//         ? 'bg-green-50 text-green-700 border border-green-100'
//         : 'bg-gray-100 text-gray-500 border border-gray-200'
//         }`}
//     >
//       <span
//         className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-green-500' : 'bg-gray-400'
//           }`}
//       />

//       {status}
//     </span>
//   );
// }

// export default function EmployerPortal() {
//   const [currentUser, setCurrentUser] = useState(null);
//   const [userLoading, setUserLoading] = useState(true);
//   const [error, setError] = useState('');

//   const [jobs, setJobs] = useState([]);
//   const [loadingJobs, setLoadingJobs] = useState(true);
//   const [jobsError, setJobsError] = useState('');
//   const [activeNav, setActiveNav] = useState('Overview');
//   const [search, setSearch] = useState('');
//   const [statusFilter, setStatusFilter] = useState('All');
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [openMenu, setOpenMenu] = useState(null);
//   const [deletingJob, setDeletingJob] = useState(null);
//   const [deleteLoading, setDeleteLoading] = useState(false);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchAuthenticatedUser = async () => {
//       try {
//         setUserLoading(true);
//         setError('');

//         const response = await fetch(
//           `${BASE_URL}/auth/me`,
//           {
//             method: 'GET',
//             credentials: 'include',
//           }
//         );

//         const data = await response.json();
//         console.log(data);

//         if (!response.ok) {
//           throw new Error(data?.message || 'Unable to fetch your account information.');
//         }

//         setCurrentUser(data.user);
//       } catch (error) {
//         console.error('Error fetching authenticated user:', error);

//         setError(
//           error.message || 'Unable to load your account information.'
//         );
//       } finally {
//         setUserLoading(false);
//       }
//     };

//     fetchAuthenticatedUser();
//   }, []);

//   const displayEmployerName = currentUser?.fullName || 'employer-name';
//   // const companyName = 'Your Company';
//   const initial = displayEmployerName.charAt(0).toUpperCase();

//   const fetchUserJobs = async () => {
//     try {
//       setLoadingJobs(true);
//       setJobsError('');

//       // const response = await fetch(
//       //   `${BASE_URL}/jobs/user-defined-jobs`,
//       //   {
//       //     method: 'GET',
//       //     credentials: 'include',
//       //   }
//       // );

//       const response = await fetch(
//         `${BASE_URL}/jobs/user-defined-jobs-with-counts`,
//         { method: 'GET', credentials: 'include' }
//       );

//       const data = await response.json();

//       console.log('User-created jobs:', data);
//       console.log('More from User-created jobs:', data.data);

//       if (!response.ok) {
//         throw new Error(
//           data?.message || 'Unable to fetch your jobs.'
//         );
//       }

//       /*
//        * Depending on your controller's response structure,
//        * this may be data.jobs or data.userJobs.
//        */
//       setJobs(data.data);
//       console.log(data);

//     } catch (error) {
//       console.error('Error fetching user-created jobs:', error);

//       setJobsError(
//         error.message || 'Unable to load your jobs.'
//       );
//     } finally {
//       setLoadingJobs(false);
//     }
//   };

//   useEffect(() => {
//     fetchUserJobs();
//   }, []);

//   const sortedJobs = [...jobs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
//   console.log("Here is the list of sorted jobs: ", sortedJobs);

//   const filteredJobs = useMemo(() => {
//     return jobs.filter((job) => {
//       const matchesSearch =
//         job.title.toLowerCase().includes(search.toLowerCase()) ||
//         job.location.toLowerCase().includes(search.toLowerCase());

//       const matchesStatus =
//         statusFilter === 'All' || job.status === statusFilter;

//       return matchesSearch && matchesStatus;
//     });
//   }, [jobs, search, statusFilter]);

//   // TODO:
//   const activeJobs = jobs.filter((job) => job.status === 'opened').length;
//   // const activeJobs = jobs.length;

//   // const totalApplicants = jobs.reduce(
//   //   (total, job) => total + job.applicants,
//   //   0
//   // );
//   const totalApplicants = jobs.reduce(
//     (total, job) => total + (job.applicantCount || 0),
//     0
//   );
//   const totalViews = jobs.reduce((total, job) => total + job.views, 0);

//   const handleDeleteJob = async () => {
//     if (!deletingJob) return;

//     try {
//       setDeleteLoading(true);

//       const jobId =
//         deletingJob._id || deletingJob.id;

//       const response = await fetch(
//         `${BASE_URL}/jobs/delete-job?jobId=${jobId}`,
//         {
//           method: 'DELETE',
//           credentials: 'include',
//         }
//       );

//       const data = await response.json();

//       console.log(
//         'Delete job response:',
//         data
//       );

//       if (!response.ok) {
//         throw new Error(
//           data?.message ||
//           'Unable to delete this job.'
//         );
//       }

//       /*
//        * Remove the deleted job immediately from
//        * the current UI instead of making the user
//        * wait for another GET request.
//        */
//       setJobs((currentJobs) =>
//         currentJobs.filter(
//           (job) =>
//             (job._id || job.id) !== jobId
//         )
//       );

//       setDeletingJob(null);

//     } catch (error) {
//       console.error(
//         'Delete job error:',
//         error
//       );

//       setJobsError(
//         error.message ||
//         'Unable to delete this job.'
//       );
//     } finally {
//       setDeleteLoading(false);
//     }
//   };

//   const navItems = [
//     {
//       label: 'Overview',
//       icon: LayoutDashboard,
//     },
//     {
//       label: 'My Jobs',
//       icon: BriefcaseBusiness,
//       count: activeJobs,
//     },
//     {
//       label: 'Applicants',
//       icon: Users,
//       count: totalApplicants,
//     },
//     {
//       label: 'Analytics',
//       icon: BarChart3,
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-[#f7f8f7] text-gray-900">
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

//         .employer-font {
//           font-family: 'Plus Jakarta Sans', Inter, system-ui, sans-serif;
//         }

//         .dashboard-font {
//           font-family: Inter, system-ui, sans-serif;
//         }

//         .portal-scrollbar::-webkit-scrollbar {
//           width: 5px;
//           height: 5px;
//         }

//         .portal-scrollbar::-webkit-scrollbar-track {
//           background: transparent;
//         }

//         .portal-scrollbar::-webkit-scrollbar-thumb {
//           background: #d1d5db;
//           border-radius: 999px;
//         }
//       `}</style>

//       <div className="dashboard-font flex min-h-screen">
//         {/* ─────────────────────────────────────────────────────────────── */}
//         {/* SIDEBAR                                                        */}
//         {/* ─────────────────────────────────────────────────────────────── */}

//         <aside
//           className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] bg-[#090b09] text-white border-r border-white/[0.06] flex flex-col transition-transform duration-300 ${mobileMenuOpen
//             ? 'translate-x-0'
//             : '-translate-x-full lg:translate-x-0'
//             }`}
//         >
//           <div className="h-20 px-6 flex items-center justify-between border-b border-white/[0.06]">
//             <div className="flex items-center gap-3">
//               <div className="w-9 h-9 rounded-xl bg-green-600 flex items-center justify-center">
//                 <BriefcaseBusiness size={18} className="text-white" />
//               </div>

//               <div>
//                 <p className="employer-font text-sm font-extrabold">
//                   TalentHub<span className="text-green-500">NG</span>
//                 </p>
//                 <p className="text-[10px] text-gray-500 font-medium mt-0.5">
//                   Employer Portal
//                 </p>
//               </div>
//             </div>

//             <button
//               onClick={() => setMobileMenuOpen(false)}
//               className="lg:hidden text-gray-500 hover:text-white"
//             >
//               <X size={19} />
//             </button>
//           </div>

//           <div className="px-4 py-6">
//             <p className="px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-600">
//               Workspace
//             </p>

//             <nav className="space-y-1">
//               {navItems.map(({ label, icon: Icon, count }) => {
//                 const active = activeNav === label;

//                 return (
//                   <button
//                     key={label}
//                     onClick={() => {
//                       setActiveNav(label);
//                       setMobileMenuOpen(false);
//                     }}
//                     className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${active
//                       ? 'bg-green-600 text-white shadow-lg shadow-green-950/20'
//                       : 'text-gray-400 hover:text-white hover:bg-white/[0.05]'
//                       }`}
//                   >
//                     <Icon size={17} />

//                     <span className="flex-1 text-left">{label}</span>

//                     {count !== undefined && (
//                       <span
//                         className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${active
//                           ? 'bg-white/15 text-white'
//                           : 'bg-white/[0.06] text-gray-500'
//                           }`}
//                       >
//                         {count}
//                       </span>
//                     )}
//                   </button>
//                 );
//               })}
//             </nav>

//             <p className="px-3 mb-3 mt-9 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-600">
//               Account
//             </p>

//             <nav className="space-y-1">
//               <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">
//                 <Building2 size={17} />
//                 Company profile
//               </button>

//               <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">
//                 <Settings size={17} />
//                 Settings
//               </button>

//               <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all" onClick={handleBackToHome}>
//                 <Building2 size={17} />
//                 Back to Dashboard
//               </button>
//             </nav>
//           </div>

//           <div className="mt-auto p-4 border-t border-white/[0.06]">
//             <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04]">
//               <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center text-sm font-extrabold">
//                 {initial}
//               </div>

//               <div className="min-w-0 flex-1">
//                 <p className="text-xs font-bold text-white truncate">
//                   {displayEmployerName}
//                 </p>

//                 <div className="flex items-center gap-1 mt-0.5">
//                   <ShieldCheck size={10} className="text-green-400" />
//                   <span className="text-[10px] text-green-400 font-semibold">
//                     Employer
//                   </span>
//                 </div>
//               </div>

//               <button className="text-gray-600 hover:text-gray-300">
//                 <MoreHorizontal size={17} />
//               </button>
//             </div>
//           </div>
//         </aside>

//         {/* Mobile backdrop */}
//         {mobileMenuOpen && (
//           <button
//             onClick={() => setMobileMenuOpen(false)}
//             className="fixed inset-0 z-40 bg-black/50 lg:hidden"
//             aria-label="Close menu"
//           />
//         )}

//         {/* ─────────────────────────────────────────────────────────────── */}
//         {/* MAIN                                                          */}
//         {/* ─────────────────────────────────────────────────────────────── */}

//         <main className="flex-1 min-w-0">
//           {/* Top bar */}
//           <header className="h-20 bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
//             <div className="flex items-center gap-3">
//               <button
//                 onClick={() => setMobileMenuOpen(true)}
//                 className="lg:hidden w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600"
//               >
//                 <Menu size={18} />
//               </button>

//               <div>
//                 <p className="text-xs text-gray-400 font-medium">
//                   Employer workspace
//                 </p>

//                 <h1 className="employer-font text-base sm:text-lg font-extrabold text-gray-950">
//                   {activeNav}
//                 </h1>
//               </div>
//             </div>

//             <div className="flex items-center gap-2 sm:gap-3">
//               <button className="relative w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 transition-colors">
//                 <Bell size={17} />

//                 <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-green-500 rounded-full ring-2 ring-white" />
//               </button>

//               <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50">
//                 <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-bold">
//                   {initial}
//                 </div>

//                 <span className="text-xs font-semibold text-gray-700">
//                   {displayEmployerName}
//                 </span>

//                 <ChevronDown size={14} className="text-gray-400" />
//               </button>
//             </div>
//           </header>

//           <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-9">
//             {/* ───────────────────────────────────────────────────────── */}
//             {/* OVERVIEW HEADER                                          */}
//             {/* ───────────────────────────────────────────────────────── */}

//             <section className="mb-8">
//               <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
//                 <div>
//                   <div className="inline-flex items-center gap-2 mb-3">
//                     <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
//                     <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-green-600">
//                       Employer account active
//                     </span>
//                   </div>

//                   <h2 className="employer-font text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-950">
//                     Good to see you, {displayEmployerName.split(' ')[0]}.
//                   </h2>

//                   <p className="text-sm text-gray-500 mt-2 max-w-xl leading-relaxed">
//                     Manage your listings, keep an eye on applicants, and find
//                     the right people for your team from one place.
//                     TalentHubNG is powered by Signup.com.ng, Nigerian's number 1 HR Platform
//                   </p>
//                 </div>

//                 <button
//                   onClick={() => navigate("/employer/create-job")}
//                   className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-green-900/10"
//                 >
//                   <Plus size={17} />
//                   Create a job
//                 </button>
//               </div>
//             </section>

//             {/* ───────────────────────────────────────────────────────── */}
//             {/* STATS                                                    */}
//             {/* ───────────────────────────────────────────────────────── */}

//             <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
//               <StatCard
//                 icon={BriefcaseBusiness}
//                 label="Active listings"
//                 value={activeJobs}
//                 detail="Currently accepting applications"
//                 trend="+1 this month"
//               />

//               {/* <StatCard
//                 icon={Users}
//                 label="Total applicants"
//                 value={10}
//                 // value={totalApplicants}
//                 detail="Across all your listings"
//                 trend="+18.4%"
//               /> */}
//               <StatCard
//                 icon={Users}
//                 label="Total applicants"
//                 value={totalApplicants}
//                 detail="Across all your listings"
//                 trend="+18.4%"
//               />

//               <StatCard
//                 icon={Eye}
//                 label="Listing views"
//                 value={10}
//                 // value={totalViews}
//                 detail="People who viewed your roles"
//                 trend="+12.8%"
//               />

//               {/* <StatCard
//                 icon={BarChart3}
//                 label="Application rate"
//                 value="8.6%"
//                 detail="Views converted to applications"
//                 trend="+2.1%"
//               /> */}
//             </section>

//             {/* ───────────────────────────────────────────────────────── */}
//             {/* MAIN GRID                                                 */}
//             {/* ───────────────────────────────────────────────────────── */}

//             <div className="grid xl:grid-cols-[minmax(0,1fr)_350px] gap-6">
//               <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">

//                 {/* Section header */}
//                 <div className="flex flex-col gap-4 border-b border-zinc-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">

//                   <div>
//                     <h2 className="text-lg font-bold text-zinc-950">
//                       Your job listings
//                     </h2>

//                     <p className="mt-1 text-sm text-zinc-500">
//                       Manage the positions you've published.
//                     </p>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={fetchUserJobs}
//                     disabled={loadingJobs}
//                     className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
//                   >
//                     <RefreshCw
//                       size={16}
//                       className={loadingJobs ? 'animate-spin' : ''}
//                     />

//                     Refresh
//                   </button>

//                 </div>

//                 {/* Loading */}
//                 {loadingJobs && (
//                   <div className="divide-y divide-zinc-100">

//                     {[1, 2, 3].map((item) => (
//                       <div
//                         key={item}
//                         className="animate-pulse px-5 py-6 sm:px-6"
//                       >
//                         <div className="flex gap-4">

//                           <div className="h-11 w-11 shrink-0 rounded-xl bg-zinc-100" />

//                           <div className="min-w-0 flex-1">
//                             <div className="h-4 w-2/5 rounded bg-zinc-100" />
//                             <div className="mt-3 h-3 w-1/3 rounded bg-zinc-100" />
//                             <div className="mt-3 h-3 w-1/4 rounded bg-zinc-100" />
//                           </div>

//                         </div>
//                       </div>
//                     ))}

//                   </div>
//                 )}

//                 {/* Error */}
//                 {!loadingJobs && jobsError && (
//                   <div className="flex flex-col items-center px-6 py-14 text-center">

//                     <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
//                       <AlertCircle size={22} />
//                     </div>

//                     <h3 className="mt-4 font-semibold text-zinc-950">
//                       Couldn't load your jobs
//                     </h3>

//                     <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
//                       {jobsError}
//                     </p>

//                     <button
//                       type="button"
//                       onClick={fetchUserJobs}
//                       className="mt-5 inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
//                     >
//                       <RefreshCw size={16} />
//                       Try again
//                     </button>

//                   </div>
//                 )}

//                 {/* Empty state */}
//                 {!loadingJobs && !jobsError && jobs.length === 0 && (
//                   <div className="flex flex-col items-center px-6 py-16 text-center">

//                     <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
//                       <BriefcaseBusiness size={28} />
//                     </div>

//                     <h3 className="mt-5 text-lg font-bold text-zinc-950">
//                       No jobs posted yet
//                     </h3>

//                     <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
//                       You haven't created a job listing yet. Create your first
//                       listing and start finding the right candidates.
//                     </p>

//                     <button
//                       type="button"
//                       onClick={() => navigate('/employer/create-job')}
//                       className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-emerald-400"
//                     >
//                       <Plus size={18} />
//                       Create your first job
//                     </button>

//                   </div>
//                 )}

//                 {/* Jobs */}
//                 {!loadingJobs && !jobsError && jobs.length > 0 && (
//                   <div className="divide-y divide-zinc-100">

//                     {sortedJobs.map((job) => (
//                       <article
//                         key={job._id || job.id}
//                         className="px-5 py-6 transition hover:bg-zinc-50/70 sm:px-6"
//                       >

//                         <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

//                           {/* Job information */}
//                           <div className="flex min-w-0 gap-4">

//                             <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
//                               <BriefcaseBusiness size={20} />
//                             </div>

//                             <div className="min-w-0">

//                               <div className="flex flex-wrap items-center gap-2">

//                                 <h3 className="truncate font-bold text-zinc-950">
//                                   {job.title}
//                                 </h3>

//                                 <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
//                                   <CheckCircle2 size={12} />
//                                   Published
//                                 </span>
//                                 {Date.now() - new Date(job.createdAt).getTime() < 86400000 && (
//                                   <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
//                                     New
//                                   </span>
//                                 )}

//                               </div>

//                               {/* <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-500">

//                                 {job.company_name && (
//                                   <span className="inline-flex items-center gap-1.5">
//                                     <Building2 size={14} />
//                                     {job.company_name}
//                                   </span>
//                                 )}

//                                 {job.location && (
//                                   <span className="inline-flex items-center gap-1.5">
//                                     <MapPin size={14} />
//                                     {job.location}
//                                   </span>
//                                 )}

//                                 {job.workplaceType && (
//                                   <span className="capitalize">
//                                     {job.workplaceType}
//                                   </span>
//                                 )}

//                                 {job.employmentType && (
//                                   <span>
//                                     {job.employmentType}
//                                   </span>
//                                 )}

//                               </div> */}

//                               <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-500">

//                                 {job.company_name && (
//                                   <span className="inline-flex items-center gap-1.5">
//                                     <Building2 size={14} />
//                                     {job.company_name}
//                                   </span>
//                                 )}

//                                 {job.location && (
//                                   <span className="inline-flex items-center gap-1.5">
//                                     <MapPin size={14} />
//                                     {job.location}
//                                   </span>
//                                 )}

//                                 {job.workplaceType && (
//                                   <span className="capitalize">
//                                     {job.workplaceType}
//                                   </span>
//                                 )}

//                                 {job.employmentType && (
//                                   <span>
//                                     {job.employmentType}
//                                   </span>
//                                 )}

//                                 {job.createdAt && (
//                                   <span
//                                     className="inline-flex items-center gap-1.5"
//                                     title={new Date(job.createdAt).toLocaleString()}
//                                   >
//                                     <Clock size={14} />
//                                     {formatTimeAgo(job.createdAt)}
//                                   </span>
//                                 )}

//                                 {
//                                   job.status && (
//                                     <span className="inline-flex items-center gap-1.5">
//                                       This Job is currently {job.status}
//                                       {/* {
//                                         if (job.status == "opened") {
//                                           They are actively recruiting for this role
//                                         }
//                                       } */}
//                                     </span>
//                                   )
//                                 }

//                               </div>

//                               {/* Tags */}
//                               {Array.isArray(job.tags) && job.tags.length > 0 && (
//                                 <div className="mt-3 flex flex-wrap gap-1.5">

//                                   {job.tags.slice(0, 5).map((tag) => (
//                                     <span
//                                       key={tag}
//                                       className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600"
//                                     >
//                                       {tag}
//                                     </span>
//                                   ))}

//                                   {job.tags.length > 5 && (
//                                     <span className="px-1 py-1 text-xs text-zinc-400">
//                                       +{job.tags.length - 5} more
//                                     </span>
//                                   )}

//                                 </div>
//                               )}

//                             </div>

//                           </div>

//                           {/* Actions */}
//                           <div className="flex shrink-0 items-center gap-2">
//                             <button
//                               type="button"
//                               onClick={() => navigate(`/employer/applicants/${job._id || job.id}`)}
//                               className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100"
//                             >
//                               <Users size={15} />
//                               Applicants
//                             </button>

//                             <button
//                               type="button"
//                               onClick={() =>
//                                 navigate(
//                                   `/employer/edit-job/${job._id || job.id}`,
//                                   {
//                                     state: {
//                                       job,
//                                     },
//                                   }
//                                 )
//                               }
//                               className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
//                             >
//                               <Pencil size={15} />
//                               Edit
//                             </button>

//                             <button
//                               type="button"
//                               onClick={() => setDeletingJob(job)}
//                               className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100"
//                             >
//                               <Trash2 size={15} />
//                               Delete
//                             </button>

//                           </div>

//                         </div>

//                       </article>
//                     ))}

//                   </div>
//                 )}

//               </section>

//               {/* ─────────────────────────────────────────────────────── */}
//               {/* RIGHT COLUMN                                           */}
//               {/* ─────────────────────────────────────────────────────── */}
//               <EmployerPortalSideNavRight />

//             </div>

//             {/* ───────────────────────────────────────────────────────── */}
//             {/* LOWER INSIGHT                                            */}
//             {/* ───────────────────────────────────────────────────────── */}

//             <section className="mt-6">
//               <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
//                 <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
//                   <div className="flex items-start gap-4">
//                     <div className="w-11 h-11 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center shrink-0">
//                       <TrendingUp size={19} className="text-green-600" />
//                     </div>

//                     <div>
//                       <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-green-600">
//                         Hiring insight
//                       </p>

//                       <h3 className="employer-font text-sm sm:text-base font-extrabold text-gray-950 mt-1">
//                         Your listings are attracting candidates.
//                       </h3>

//                       <p className="text-xs text-gray-500 mt-1.5 leading-relaxed max-w-2xl">
//                         Your open roles have received more views this week.
//                         Keep your requirements clear and respond quickly to
//                         strong applicants to keep the pipeline moving.
//                       </p>
//                     </div>
//                   </div>

//                   <button
//                     onClick={() => setActiveNav('Analytics')}
//                     className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 hover:border-green-300 hover:bg-green-50 text-gray-700 hover:text-green-700 rounded-xl text-xs font-bold transition-all shrink-0"
//                   >
//                     Explore analytics
//                     <ArrowRightIcon />
//                   </button>
//                 </div>
//               </div>
//             </section>

//             {deletingJob && (
//               <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">

//                 <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

//                   <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
//                     <Trash2 size={21} />
//                   </div>

//                   <h2 className="mt-5 text-xl font-bold text-zinc-950">
//                     Delete this job?
//                   </h2>

//                   <p className="mt-2 text-sm leading-6 text-zinc-500">
//                     You're about to permanently delete
//                     <span className="font-semibold text-zinc-800">
//                       {' '}{deletingJob.title}
//                     </span>.
//                     This action cannot be undone.
//                   </p>

//                   <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

//                     <button
//                       type="button"
//                       onClick={() => setDeletingJob(null)}
//                       disabled={deleteLoading}
//                       className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
//                     >
//                       Cancel
//                     </button>

//                     <button
//                       type="button"
//                       onClick={handleDeleteJob}
//                       disabled={deleteLoading}
//                       className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {deleteLoading ? (
//                         <>
//                           <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
//                           Deleting...
//                         </>
//                       ) : (
//                         <>
//                           <Trash2 size={16} />
//                           Delete job
//                         </>
//                       )}
//                     </button>

//                   </div>

//                 </div>
//               </div>
//             )}

//             {/* Footer */}
//             <footer className="mt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-gray-400">
//               <p>
//                 TalentHub, Powered by Signup.com.ng Employer Portal · Manage your hiring workspace
//               </p>

//               <div className="flex items-center gap-4">
//                 <button className="hover:text-gray-700 transition-colors">
//                   Help
//                 </button>
//                 <button className="hover:text-gray-700 transition-colors">
//                   Privacy
//                 </button>
//                 <button className="hover:text-gray-700 transition-colors">
//                   Terms
//                 </button>
//               </div>
//             </footer>
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// }

// function ZapIcon() {
//   return (
//     <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center">
//       <TrendingUp size={15} className="text-green-400" />
//     </div>
//   );
// }

// function ArrowRightIcon() {
//   return <ChevronRight size={14} />;
// }