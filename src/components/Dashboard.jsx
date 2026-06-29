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
  X
} from 'lucide-react';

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

  /* ─── Nav items (DRY helper to avoid repetition) ──────────────────────── */
  const navItems = [
    { id: 'overview',    label: 'Overview',          Icon: User      },
    { id: 'cv-builder',  label: 'Build / Manage CV',  Icon: FileText  },
    { id: 'jobs',        label: 'Apply for Jobs',     Icon: Briefcase },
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
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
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


// import React, { useState, useEffect } from 'react';
// import { 
//   User, 
//   FileText, 
//   Briefcase, 
//   LogOut, 
//   Plus, 
//   CheckCircle, 
//   Clock, 
//   MapPin, 
//   Building,
//   Menu,
//   X
// } from 'lucide-react';

// export default function App() {
//   // 1. STATE FOR REAL USER & BUSINESS DATA (Initialized blank/loading)
//   const [user, setUser] = useState({ name: localStorage.fullName, role: "Employee" });
//   const [metrics, setMetrics] = useState({ applicationsSent: 0, interviewsScheduled: 0, profileStrength: '0%' });
//   const [activities, setActivities] = useState([]);
//   const [jobs, setJobs] = useState([]);
//   const [activeCv, setActiveCv] = useState(null);
  
//   const [activeTab, setActiveTab] = useState('overview');
//   const [greeting, setGreeting] = useState('Hello');
//   const [loading, setLoading] = useState(true);
  
//   // Mobile responsive sidebar drawer state
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

//   // 2. DYNAMIC GREETING LOGIC
//   useEffect(() => {
//     const hr = new Date().getHours();
//     if (hr < 12) setGreeting('Good morning');
//     else if (hr < 17) setGreeting('Good afternoon');
//     else setGreeting('Good evening');
//   }, []);

//   // 3. NATIVE BACKEND FETCH DATA CONNECTORS
//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       try {
//         const token = localStorage.getItem('authToken');
//         console.log(token);
//         const headers = {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         };

//         // Parallelize your native fetch calls to your API endpoints
//         const [userRes, jobsRes, dashboardRes] = await Promise.all([
//           fetch('http://localhost:5000/api/v1/user/profile', { headers }),
//           fetch('http://localhost:5000/api/v1/jobs', { headers }),
//           fetch('http://localhost:5000/api/v1/dashboard/summary', { headers })
//         ]);

//         console.log(userRes)
//         console.log(jobsRes)
//         console.log(dashboardRes)

//         if (userRes.ok && jobsRes.ok && dashboardRes.ok) {
//           const userData = await userRes.json();
//           const jobsData = await jobsRes.json();
//           const dashboardData = await dashboardRes.json();

//           setUser({ name: userData.name, role: userData.role || "Employee" });
//           setJobs(jobsData.jobs || []);
//           setMetrics({
//             applicationsSent: dashboardData.applicationsSent || 0,
//             interviewsScheduled: dashboardData.interviewsScheduled || 0,
//             profileStrength: dashboardData.profileStrength || '50%'
//           });
//           setActivities(dashboardData.recentActivities || []);
//           setActiveCv(dashboardData.activeCv || null);
//         }
//       } catch (error) {
//         console.error("Error communicating with Node.js backend: ", error);
//         // Fallback states can go here if local servers drop out
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchDashboardData();
//   }, []);

//   // 4. HANDLERS FOR ACTIONS
//   const handleJobApply = async (jobId) => {
//     try {
//       const token = localStorage.getItem('authToken');
//       const response = await fetch('http://localhost:5000/api/jobs/apply', {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({ jobId })
//       });
      
//       if (response.ok) {
//         // Optimistically update applied status locally
//         setJobs(prevJobs => prevJobs.map(job => job.id === jobId ? { ...job, status: 'Applied' } : job));
//         setMetrics(prev => ({ ...prev, applicationsSent: prev.applicationsSent + 1 }));
//       }
//     } catch (err) {
//       console.error("Application processing error: ", err);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="h-screen w-screen bg-slate-50 flex items-center justify-center font-sans">
//         <div className="flex flex-col items-center gap-2">
//           <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
//           <p className="text-xs font-semibold text-zinc-500 tracking-wider">LOADING PROFILE...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex h-screen bg-slate-50 text-black font-sans relative overflow-hidden">
      
//       {/* DESKTOP SIDEBAR */}
//       <aside className="hidden md:flex w-64 bg-black text-white flex-col justify-between p-6 shrink-0">
//         <div>
//           <div className="flex items-center gap-2 mb-10">
//             <div className="h-8 w-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-black">H</div>
//             <span className="text-xl font-bold tracking-wider">HR<span className="text-emerald-500">NEXUS</span></span>
//           </div>
//           <nav className="space-y-2">
//             <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}><User size={18} /> Overview</button>
//             <button onClick={() => setActiveTab('cv-builder')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'cv-builder' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}><FileText size={18} /> Build / Manage CV</button>
//             <button onClick={() => setActiveTab('jobs')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'jobs' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}><Briefcase size={18} /> Apply for Jobs</button>
//           </nav>
//         </div>
//         <button className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400 transition-colors"><LogOut size={18} /> Logout</button>
//       </aside>

//       {/* MOBILE SIDEBAR MOBILE DRAWER DRAWER OVERLAY */}
//       {isMobileMenuOpen && (
//         <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
//           <aside className="w-64 h-full bg-black text-white flex flex-col justify-between p-6" onClick={(e) => e.stopPropagation()}>
//             <div>
//               <div className="flex items-center justify-between mb-10">
//                 <div className="flex items-center gap-2">
//                   <div className="h-8 w-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-black">H</div>
//                   <span className="text-xl font-bold tracking-wider">HR<span className="text-emerald-500">NEXUS</span></span>
//                 </div>
//                 <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
//               </div>
//               <nav className="space-y-2">
//                 <button onClick={() => { setActiveTab('overview'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}><User size={18} /> Overview</button>
//                 <button onClick={() => { setActiveTab('cv-builder'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'cv-builder' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}><FileText size={18} /> Build / Manage CV</button>
//                 <button onClick={() => { setActiveTab('jobs'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'jobs' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}><Briefcase size={18} /> Apply for Jobs</button>
//               </nav>
//             </div>
//             <button className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400 transition-colors"><LogOut size={18} /> Logout</button>
//           </aside>
//         </div>
//       )}

//       {/* MAIN CONTENT AREA */}
//       <main className="flex-1 flex flex-col overflow-y-auto w-full">
        
//         {/* TOP BAR / HEADER */}
//         <header className="bg-white border-b border-gray-200 px-4 md:px-8 py-4 flex justify-between items-center sticky top-0 z-10">
//           <div className="flex items-center gap-3">
//             {/* Hamburger Button for Mobile devices */}
//             <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-1 text-black hover:bg-zinc-100 rounded">
//               <Menu size={24} />
//             </button>
//             <div>
//               <h1 className="text-xl md:text-2xl font-bold tracking-tight text-zinc-900">
//                 {greeting}, <span className="text-emerald-600">{user.name}</span>! 👋
//               </h1>
//               <p className="hidden sm:block text-xs text-gray-500 mt-0.5">Welcome back to your career portal.</p>
//             </div>
//           </div>
//           <div className="flex items-center gap-3">
//             <div className="text-right">
//               <p className="text-sm font-semibold text-zinc-950">{user.name}</p>
//               <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-medium">{user.role}</span>
//             </div>
//             <div className="h-10 w-10 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold border-2 border-emerald-500 shrink-0">
//               {user.name ? user.name.charAt(0) : "U"}
//             </div>
//           </div>
//         </header>

//         {/* DYNAMIC TAB BODY */}
//         <div className="p-4 md:p-8 max-w-6xl w-full mx-auto space-y-8">
          
//           {/* TAB 1: OVERVIEW */}
//           {activeTab === 'overview' && (
//             <div className="space-y-6">
//               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:grid-cols-3 md:gap-6">
//                 <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
//                   <div>
//                     <p className="text-sm font-medium text-gray-500">Applications Sent</p>
//                     <h3 className="text-3xl font-bold mt-1">{metrics.applicationsSent}</h3>
//                   </div>
//                   <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle size={24} /></div>
//                 </div>
//                 <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
//                   <div>
//                     <p className="text-sm font-medium text-gray-500">Interviews Scheduled</p>
//                     <h3 className="text-3xl font-bold mt-1">{metrics.interviewsScheduled}</h3>
//                   </div>
//                   <div className="p-3 bg-zinc-100 text-black rounded-lg"><Clock size={24} /></div>
//                 </div>
//                 <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between sm:col-span-2 md:col-span-1">
//                   <div>
//                     <p className="text-sm font-medium text-gray-500">Profile Strength</p>
//                     <h3 className="text-3xl font-bold mt-1">{metrics.profileStrength}</h3>
//                   </div>
//                   <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><FileText size={24} /></div>
//                 </div>
//               </div>

//               <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
//                 <h3 className="text-lg font-bold mb-4 text-zinc-900">Recent Activity</h3>
//                 <div className="border-l-2 border-emerald-500 ml-3 space-y-6 py-2">
//                   {activities.length > 0 ? (
//                     activities.map((act, index) => (
//                       <div key={index} className="relative pl-6">
//                         <div className={`absolute -left-[7px] top-1.5 h-3 w-3 rounded-full ${act.type === 'update' ? 'bg-zinc-400' : 'bg-emerald-500'}`}></div>
//                         <p className="text-sm font-semibold">{act.text}</p>
//                         <span className="text-xs text-gray-400">{act.timestamp}</span>
//                       </div>
//                     ))
//                   ) : (
//                     <p className="text-sm text-gray-400 pl-4">No recent activity found.</p>
//                   )}
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* TAB 2: CV BUILDER */}
//           {activeTab === 'cv-builder' && (
//             <div className="bg-white p-6 md:p-8 rounded-xl border border-gray-200 shadow-sm space-y-6">
//               <div>
//                 <h2 className="text-xl font-bold text-zinc-900">CV Builder & Manager</h2>
//                 <p className="text-sm text-gray-500">Create or upload your optimized resume to increase your match rate.</p>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-emerald-500 transition-colors cursor-pointer group">
//                   <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition-colors mb-4">
//                     <Plus size={24} />
//                   </div>
//                   <h4 className="font-semibold text-sm">Build a New CV</h4>
//                   <p className="text-xs text-gray-400 mt-1">Use our interactive first-principles template tool.</p>
//                 </div>

//                 {activeCv ? (
//                   <div className="border border-gray-200 rounded-xl p-6 flex flex-col justify-between bg-zinc-50">
//                     <div className="flex items-start justify-between gap-2">
//                       <div className="flex items-center gap-3 min-w-0">
//                         <div className="p-2 bg-black text-white rounded shrink-0"><FileText size={20} /></div>
//                         <div className="min-w-0">
//                           <h4 className="font-semibold text-sm truncate">{activeCv.filename}</h4>
//                           <p className="text-xs text-gray-400">Updated {activeCv.updatedAt}</p>
//                         </div>
//                       </div>
//                       <span className="text-xs bg-emerald-100 text-emerald-800 font-medium px-2 py-0.5 rounded shrink-0">Active</span>
//                     </div>
//                     <div className="mt-6 flex gap-2">
//                       <button className="flex-1 text-xs font-semibold py-2 bg-white border border-gray-300 rounded hover:bg-gray-50">Preview</button>
//                       <button className="flex-1 text-xs font-semibold py-2 bg-black text-white rounded hover:bg-zinc-800">Replace</button>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center bg-zinc-50 text-center">
//                     <p className="text-sm text-gray-400">No active CV found. Please upload or generate a CV.</p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {/* TAB 3: JOBS APPLICATION PORTAL */}
//           {activeTab === 'jobs' && (
//             <div className="space-y-6">
//               <div>
//                 <h2 className="text-xl font-bold text-zinc-900">Explore Open Positions</h2>
//                 <p className="text-sm text-gray-500">Find vetted roles matching your tech stack.</p>
//               </div>

//               <div className="space-y-4">
//                 {jobs.length > 0 ? (
//                   jobs.map((job) => (
//                     <div key={job.id} className="bg-white p-4 md:p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-emerald-300 transition-all">
//                       <div className="space-y-2 min-w-0">
//                         <h3 className="font-bold text-lg text-zinc-950 truncate">{job.title}</h3>
//                         <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-gray-500 font-medium">
//                           <span className="flex items-center gap-1 truncate"><Building size={14} /> {job.company}</span>
//                           <span className="flex items-center gap-1"><MapPin size={14} /> {job.location}</span>
//                           <span className="bg-zinc-100 px-2 py-0.5 rounded text-black shrink-0">{job.type}</span>
//                         </div>
//                       </div>
//                       <div className="w-full sm:w-auto shrink-0">
//                         {job.status === 'Applied' ? (
//                           <button disabled className="w-full sm:w-auto px-5 py-2.5 bg-zinc-100 text-zinc-400 font-semibold text-sm rounded-lg cursor-not-allowed">
//                             Applied
//                           </button>
//                         ) : (
//                           <button onClick={() => handleJobApply(job.id)} className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-lg transition-colors">
//                             Apply Now
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <p className="text-sm text-gray-400 text-center py-6">No current open roles available.</p>
//                 )}
//               </div>
//             </div>
//           )}

//         </div>
//       </main>
//     </div>
//   );
// }