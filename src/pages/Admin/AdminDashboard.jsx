import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../lib/apiClient';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    approvedJobsCount: 0,
    totalAuditLogs: 0,
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch live platform jobs and audit logs using your exact backend routes
      const [jobsRes, logsRes] = await Promise.all([
        apiFetch('/jobs/platform?limit=1'),
        apiFetch('/audit-logs?limit=5'),
      ]);

      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        if (jobsData.success) {
          setStats((prev) => ({
            ...prev,
            approvedJobsCount: jobsData.pagination?.total || 0,
          }));
        }
      }

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        if (logsData.success) {
          setRecentLogs(logsData.data?.logs || []);
          setStats((prev) => ({
            ...prev,
            totalAuditLogs: logsData.data?.pagination?.total || 0,
          }));
        }
      }
    } catch (err) {
      console.error('Failed to load admin dashboard metrics:', err);
      setError('Unable to load dashboard metrics. Check network connection.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-zinc-400 font-medium">Loading Admin Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Admin Overview
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Platform metrics, active public listings, and system security audit logs.
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="self-start md:self-auto px-4 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded-lg transition-colors flex items-center gap-2"
        >
          <span>↻</span> Refresh
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-950/40 border border-red-800/50 rounded-xl text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Approved Active Jobs</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{stats.approvedJobsCount}</span>
            <Link
              to="/jobs"
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              View Jobs Feed →
            </Link>
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Audit Trail Entries</span>
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{stats.totalAuditLogs}</span>
            <Link
              to="/admin/audit-logs"
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Full Log History →
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Audit Trail Feed */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent System Activities</h2>
          <Link
            to="/admin/audit-logs"
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
          >
            View all logs →
          </Link>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden">
          {recentLogs.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 text-sm">
              No audit activities recorded or restricted permissions.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/60">
              {recentLogs.map((log) => (
                <div key={log._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-900/60 transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded">
                        {log.action}
                      </span>
                      <span className="text-xs text-zinc-400">
                        by <strong className="text-zinc-200">{log.performedBy?.fullName || log.performedBy?.email || 'System'}</strong>
                      </span>
                    </div>
                    {log.details && <p className="text-xs text-zinc-300 mt-1">{log.details}</p>}
                  </div>
                  <span className="text-[11px] text-zinc-500 shrink-0">
                    {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { apiFetch } from '../../lib/apiClient';

// export default function AdminDashboard() {
//   const [stats, setStats] = useState({
//     totalUsers: 0,
//     totalJobs: 0,
//     pendingJobs: 0,
//     totalAppeals: 0,
//   });
//   const [recentLogs, setRecentLogs] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     fetchDashboardData();
//   }, []);

//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       // Fetch pending moderation queue counts and recent audit logs in parallel
//       const [queueRes, logsRes] = await Promise.all([
//         apiFetch('/jobs/platform?limit=1'),
//         apiFetch('/audit-logs?limit=5')
//       ]);

//       if (queueRes.ok) {
//         const queueData = await queueRes.json();
//         if (queueData.success) {
//           setStats((prev) => ({
//             ...prev,
//             pendingJobs: queueData.data.counts?.pending || 0,
//             totalJobs: queueData.data.pagination?.total || 0,
//           }));
//         }
//       }

//       if (logsRes.ok) {
//         const logsData = await logsRes.json();
//         if (logsData.success) {
//           setRecentLogs(logsData.data.logs || []);
//         }
//       }
//     } catch (err) {
//       console.error('Failed to load admin dashboard:', err);
//       setError('Failed to load dashboard metrics. Please check connection.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
//         <div className="flex items-center gap-3">
//           <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
//           <span className="text-zinc-400 font-medium">Loading Admin Dashboard...</span>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
//         <div>
//           <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
//             Admin Overview
//           </h1>
//           <p className="text-zinc-400 text-sm mt-1">
//             Monitor key metrics, moderate posted jobs, and review platform activities.
//           </p>
//         </div>
//         <button
//           onClick={fetchDashboardData}
//           className="self-start md:self-auto px-4 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded-lg transition-colors flex items-center gap-2"
//         >
//           <span>↻</span> Refresh Data
//         </button>
//       </div>

//       {error && (
//         <div className="mb-6 p-4 bg-red-950/40 border border-red-800/50 rounded-xl text-red-300 text-sm">
//           {error}
//         </div>
//       )}

//       {/* Overview Stat Cards */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
//         <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
//           <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
//             <span>Pending Moderation</span>
//             <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
//           </div>
//           <div className="mt-4 flex items-baseline justify-between">
//             <span className="text-3xl font-extrabold text-white">{stats.pendingJobs}</span>
//             <Link
//               to="/admin/moderation"
//               className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
//             >
//               Review Queue →
//             </Link>
//           </div>
//         </div>

//         <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
//           <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
//             <span>Total Jobs Posted</span>
//             <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
//           </div>
//           <div className="mt-4 flex items-baseline justify-between">
//             <span className="text-3xl font-extrabold text-white">{stats.totalJobs}</span>
//             <span className="text-xs text-zinc-500">Platform-wide</span>
//           </div>
//         </div>

//         <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
//           <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
//             <span>Audit Logging</span>
//             <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
//           </div>
//           <div className="mt-4 flex items-baseline justify-between">
//             <span className="text-3xl font-extrabold text-white">{recentLogs.length}</span>
//             <Link
//               to="/admin/audit-logs"
//               className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
//             >
//               View All Logs →
//             </Link>
//           </div>
//         </div>
//       </div>

//       {/* Quick Action Navigation */}
//       <div className="mb-10">
//         <h2 className="text-lg font-semibold text-white mb-4">Management Modules</h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <Link
//             to="/admin/moderation"
//             className="p-5 bg-zinc-900/40 hover:bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl transition-all group"
//           >
//             <div className="flex items-center justify-between mb-2">
//               <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors">
//                 Job Moderation Queue
//               </h3>
//               <span className="text-xs px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full font-medium">
//                 {stats.pendingJobs} Action Required
//               </span>
//             </div>
//             <p className="text-xs text-zinc-400">
//               Approve, flag, or reject incoming job postings submitted by employers.
//             </p>
//           </Link>

//           <Link
//             to="/admin/audit-logs"
//             className="p-5 bg-zinc-900/40 hover:bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl transition-all group"
//           >
//             <div className="flex items-center justify-between mb-2">
//               <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors">
//                 Audit Trail Logs
//               </h3>
//               <span className="text-xs px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full font-medium">
//                 System History
//               </span>
//             </div>
//             <p className="text-xs text-zinc-400">
//               Track administrative actions, user moderations, and security events.
//             </p>
//           </Link>
//         </div>
//       </div>

//       {/* Recent Audit Activity Feed */}
//       <div>
//         <div className="flex items-center justify-between mb-4">
//           <h2 className="text-lg font-semibold text-white">Recent Admin Activities</h2>
//           <Link
//             to="/admin/audit-logs"
//             className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
//           >
//             View full log history →
//           </Link>
//         </div>

//         <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden">
//           {recentLogs.length === 0 ? (
//             <div className="p-8 text-center text-zinc-500 text-sm">
//               No recent audit activity recorded yet.
//             </div>
//           ) : (
//             <div className="divide-y divide-zinc-800/60">
//               {recentLogs.map((log) => (
//                 <div key={log._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-900/60 transition-colors">
//                   <div>
//                     <div className="flex items-center gap-2">
//                       <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded">
//                         {log.action}
//                       </span>
//                       <span className="text-xs text-zinc-400">
//                         by <strong className="text-zinc-200">{log.performedBy?.fullName || log.performedBy?.email || 'Admin'}</strong>
//                       </span>
//                     </div>
//                     <p className="text-xs text-zinc-300 mt-1">{log.details}</p>
//                   </div>
//                   <span className="text-[11px] text-zinc-500 shrink-0">
//                     {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }