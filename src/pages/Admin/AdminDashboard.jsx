// // src/pages/admin/AdminDashboard.jsx
// import { useState } from "react";
// import {
//   useSystemStats,
//   useAuditLogs,
//   useModerationQueueCounts,
//   useJobsList,
//   useCvsList,
//   useSuspendUser,
//   usePromoteUser,
//   useDemoteUser,
//   useModerateJob,
//   useRoles,
// } from "../../hooks/useAdmin";
// import { MODERATION_STATUSES } from "../../services/admin.service";
// import UsersListPanel from "./UsersListPanel";
// import JobsListPanel from "./JobsListPanel";
// import CvsListPanel from "./CvsListPanel";
// import AppealsListPanel from "./AppealsListPanel";

// // Replace with however you read the signed-in user (context, zustand, etc.)
// import { useAuth } from "../../context/AuthContext";

// // ─── Small presentational pieces ────────────────────────────────────────────

// function StatTile({ label, value, loading }) {
//   return (
//     <div className="rounded-lg border border-slate-200 bg-white p-5">
//       <p className="text-sm text-slate-500">{label}</p>
//       <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">
//         {loading ? (
//           <span className="inline-block h-8 w-16 animate-pulse rounded bg-slate-200" />
//         ) : (
//           (value ?? 0).toLocaleString()
//         )}
//       </p>
//     </div>
//   );
// }

// /**
//  * One error component for the whole page. 429 gets its own copy because
//  * "too many requests" needs a different instruction than "try again".
//  */
// function ErrorNote({ error, onRetry }) {
//   if (!error) return null;
//   const isRateLimited = error.status === 429;
//   return (
//     <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
//       <p>{error.message}</p>
//       {!isRateLimited && onRetry && (
//         <button
//           onClick={onRetry}
//           className="mt-2 font-medium underline hover:no-underline"
//         >
//           Try again
//         </button>
//       )}
//     </div>
//   );
// }

// // ─── Stats ──────────────────────────────────────────────────────────────────

// function StatsPanel() {
//   const { data, loading, error, refetch } = useSystemStats();
//   const {
//     data: queueCounts,
//     loading: queueLoading,
//     error: queueError,
//     refetch: refetchQueue,
//   } = useModerationQueueCounts();

//   // Two independent panels, two independent error states — a stats outage
//   // shouldn't take down the jobs tile and vice versa.
//   if (error) return <ErrorNote error={error} onRetry={refetch} />;
//   if (queueError) return <ErrorNote error={queueError} onRetry={refetchQueue} />;

//   const unverified = data
//     ? Math.max(0, data.totalUsers - data.verifiedUsers)
//     : 0;

//   return (
//     <div className="grid gap-4 sm:grid-cols-4">
//       <StatTile label="Total users" value={data?.totalUsers} loading={loading} />
//       <StatTile
//         label="Verified"
//         value={data?.verifiedUsers}
//         loading={loading}
//       />
//       <StatTile label="Awaiting verification" value={unverified} loading={loading} />
//       <StatTile
//         label="Approved active jobs"
//         value={queueCounts?.counts?.approved}
//         loading={queueLoading}
//       />
//     </div>
//   );
// }

// // ─── User actions ───────────────────────────────────────────────────────────

// /**
//  * Takes a raw user ID because there's no list-users endpoint yet. Once you
//  * add GET /admin/users, this panel becomes a row action in a table and the
//  * ID input disappears.
//  */
// function UserActionsPanel({ isSuperAdmin }) {
//   const [userId, setUserId] = useState("");
//   const [reason, setReason] = useState("");
//   const [notice, setNotice] = useState(null);
//   const [showUsersList, setShowUsersList] = useState(false);

//   const suspend = useSuspendUser();
//   const promote = usePromoteUser();
//   const demote = useDemoteUser();

//   const busy = suspend.pending || promote.pending || demote.pending;
//   const idLooksValid = /^[a-f\d]{24}$/i.test(userId.trim());

//   const handle = async (label, mutation, args) => {
//     setNotice(null);
//     const { ok, data, error } = await mutation.run(args);
//     setNotice(
//       ok
//         ? { tone: "ok", text: `${label} — roles are now ${(data?.roles ?? []).join(", ") || "unchanged"}.` }
//         : { tone: "bad", text: error.message }
//     );
//   };

//   return (
//     <>
//     <section className="rounded-lg border border-slate-200 bg-white p-5">
//       <h2 className="text-base font-semibold text-slate-900">User actions</h2>
//       <p className="mt-1 text-sm text-slate-500">
//         Paste a user ID to suspend an account or change its roles.
//       </p>

//       <div className="mt-4 space-y-3">
//         <label className="block">
//           <span className="text-sm text-slate-700">User ID</span>
//           <input
//             value={userId}
//             onChange={(e) => setUserId(e.target.value)}
//             placeholder="6a701acf543e086fe5f6c82a"
//             className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm
//                        focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
//           />
//           {userId && !idLooksValid && (
//             <span className="mt-1 block text-xs text-amber-700">
//               That isn't a 24-character ObjectId — the server will reject it.
//             </span>
//           )}
//         </label>

//         <label className="block">
//           <span className="text-sm text-slate-700">Reason</span>
//           <input
//             value={reason}
//             onChange={(e) => setReason(e.target.value)}
//             placeholder="Violating the code of conduct"
//             className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm
//                        focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
//           />
//           <span className="mt-1 block text-xs text-slate-500">
//             Stored on the account and written to the audit log.
//           </span>
//         </label>
//       </div>

//       <div className="mt-4 flex flex-wrap gap-2">
//         <button
//           disabled={!idLooksValid || busy}
//           onClick={() =>
//             handle("Account suspended", suspend, {
//               userId: userId.trim(),
//               isSuspended: true,
//               suspensionReason: reason,
//             })
//           }
//           className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white
//                      hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
//         >
//           {suspend.pending ? "Suspending…" : "Suspend account"}
//         </button>

//         <button
//           disabled={!idLooksValid || busy}
//           onClick={() =>
//             handle("Account reactivated", suspend, {
//               userId: userId.trim(),
//               isSuspended: false,
//               suspensionReason: reason,
//             })
//           }
//           className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
//                      hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
//         >
//           Reactivate account
//         </button>

//         {isSuperAdmin && (
//           <>
//             <button
//               disabled={!idLooksValid || busy}
//               onClick={() =>
//                 handle("Admin role granted", promote, {
//                   userId: userId.trim(),
//                   roleToAdd: "admin",
//                 })
//               }
//               className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
//                          hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
//             >
//               Make admin
//             </button>
//             <button
//               disabled={!idLooksValid || busy}
//               onClick={() =>
//                 handle("Admin role removed", demote, { userId: userId.trim() })
//               }
//               className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
//                          hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
//             >
//               Remove admin
//             </button>
//           </>
//         )}

//         <button
//           onClick={() => setShowUsersList((v) => !v)}
//           className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
//                      hover:bg-slate-50"
//         >
//           {showUsersList ? "Hide list of users" : "See list of users"}
//         </button>
//       </div>

//       {notice && (
//         <p
//           className={`mt-3 text-sm ${
//             notice.tone === "ok" ? "text-emerald-700" : "text-red-700"
//           }`}
//         >
//           {notice.text}
//         </p>
//       )}
//     </section>
//     {showUsersList && <UsersListPanel isSuperAdmin={isSuperAdmin} />}
//     </>
//   );
// }

// // ─── Audit log ──────────────────────────────────────────────────────────────

// function AuditLogPanel() {
//   const [page, setPage] = useState(1);
//   const { data, loading, error, refetch } = useAuditLogs({ page, limit: 20 });

//   const logs = data?.logs ?? [];
//   const pages = data?.pagination?.pages ?? 1;

//   return (
//     <section className="rounded-lg border border-slate-200 bg-white">
//       <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
//         <h2 className="text-base font-semibold text-slate-900">Audit log</h2>
//         {data?.pagination?.total != null && (
//           <span className="text-sm text-slate-500">
//             {data.pagination.total.toLocaleString()} entries
//           </span>
//         )}
//       </div>

//       <div className="p-5">
//         {error ? (
//           <ErrorNote error={error} onRetry={refetch} />
//         ) : loading ? (
//           <div className="space-y-2">
//             {Array.from({ length: 5 }).map((_, i) => (
//               <div key={i} className="h-10 animate-pulse rounded bg-slate-100" />
//             ))}
//           </div>
//         ) : logs.length === 0 ? (
//           <p className="text-sm text-slate-500">
//             No admin actions recorded yet. Suspending an account or moderating a
//             job will show up here.
//           </p>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full text-left text-sm">
//               <thead className="text-slate-500">
//                 <tr className="border-b border-slate-200">
//                   <th className="pb-2 pr-4 font-medium">Action</th>
//                   <th className="pb-2 pr-4 font-medium">Performed by</th>
//                   <th className="pb-2 pr-4 font-medium">Reason</th>
//                   <th className="pb-2 font-medium">When</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {logs.map((log) => (
//                   <tr key={log._id}>
//                     <td className="py-3 pr-4 text-slate-900">
//                       {String(log.action || "").replace(/_/g, " ").toLowerCase()}
//                     </td>
//                     <td className="py-3 pr-4 text-slate-600">
//                       {log.performedBy?.fullName ||
//                         log.performedBy?.email ||
//                         "Unknown"}
//                     </td>
//                     <td className="py-3 pr-4 text-slate-600">
//                       {log.reason || "—"}
//                     </td>
//                     <td className="py-3 whitespace-nowrap text-slate-500">
//                       {log.createdAt
//                         ? new Date(log.createdAt).toLocaleString()
//                         : "—"}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}

//         {pages > 1 && !error && (
//           <div className="mt-4 flex items-center gap-3">
//             <button
//               disabled={page <= 1 || loading}
//               onClick={() => setPage((p) => p - 1)}
//               className="rounded-md border border-slate-300 px-3 py-1.5 text-sm
//                          hover:bg-slate-50 disabled:opacity-40"
//             >
//               Previous
//             </button>
//             <span className="text-sm text-slate-500">
//               Page {page} of {pages}
//             </span>
//             <button
//               disabled={page >= pages || loading}
//               onClick={() => setPage((p) => p + 1)}
//               className="rounded-md border border-slate-300 px-3 py-1.5 text-sm
//                          hover:bg-slate-50 disabled:opacity-40"
//             >
//               Next
//             </button>
//           </div>
//         )}
//       </div>
//     </section>
//   );
// }

// // ─── Page ───────────────────────────────────────────────────────────────────

// export default function AdminDashboard() {
//   const { user } = useAuth();
//   const { isAdmin, isSuperAdmin } = useRoles(user);
//   const [showJobsList, setShowJobsList] = useState(false);
//   const [showCvsList, setShowCvsList] = useState(false);
//   const [showAppealsList, setShowAppealsList] = useState(false);

//   // Belt and braces — your route guard should already have caught this.
//   if (!isAdmin) {
//     return (
//       <div className="mx-auto max-w-md p-8 text-center">
//         <h1 className="text-lg font-semibold text-slate-900">
//           Admin access required
//         </h1>
//         <p className="mt-2 text-sm text-slate-600">
//           This area is limited to platform administrators.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="mx-auto max-w-5xl space-y-6 p-6">
//       <header>
//         <h1 className="text-xl font-semibold text-slate-900">Administration</h1>
//         <p className="mt-1 text-sm text-slate-600">
//           Signed in as {user?.email} · {isSuperAdmin ? "super admin" : "admin"}
//         </p>
//       </header>

//       <StatsPanel />
//       <UserActionsPanel isSuperAdmin={isSuperAdmin} />

//       <div className="flex flex-wrap gap-2">
//         <button
//           onClick={() => setShowJobsList((v) => !v)}
//           className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
//                      hover:bg-slate-50"
//         >
//           {showJobsList ? "Hide list of jobs" : "See list of jobs"}
//         </button>
//         <button
//           onClick={() => setShowCvsList((v) => !v)}
//           className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
//                      hover:bg-slate-50"
//         >
//           {showCvsList ? "Hide list of CVs" : "See list of CVs"}
//         </button>
//         <button
//           onClick={() => setShowAppealsList((v) => !v)}
//           className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
//                      hover:bg-slate-50"
//         >
//           {showAppealsList ? "Hide appeals" : "See suspension appeals"}
//         </button>
//       </div>

//       {showJobsList && <JobsListPanel />}
//       {showCvsList && <CvsListPanel />}
//       {showAppealsList && <AppealsListPanel />}

//       {/* audit-logs is requireRole("super_admin") — don't render it for a
//           plain admin, or you'll show them a guaranteed 403 that also eats
//           one of their 15 rate-limited requests. */}
//       {isSuperAdmin && <AuditLogPanel />}
//     </div>
//   );
// }


// // import React, { useState, useEffect } from 'react';
// // import { Link } from 'react-router-dom';
// // import { apiFetch } from '../../lib/apiClient';

// // export default function AdminDashboard() {
// //   const [stats, setStats] = useState({
// //     approvedJobsCount: 0,
// //     totalAuditLogs: 0,
// //   });
// //   const [recentLogs, setRecentLogs] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState(null);

// //   useEffect(() => {
// //     fetchDashboardData();
// //   }, []);

// //   const fetchDashboardData = async () => {
// //     try {
// //       setLoading(true);
// //       setError(null);

// //       // Fetch live platform jobs and audit logs using your exact backend routes
// //       const [jobsRes, logsRes] = await Promise.all([
// //         apiFetch('/jobs?limit=1'),
// //         apiFetch('/audit-logs?limit=5'),
// //       ]);

// //       if (jobsRes.ok) {
// //         const jobsData = await jobsRes.json();
// //         if (jobsData.success) {
// //           setStats((prev) => ({
// //             ...prev,
// //             approvedJobsCount: jobsData.pagination?.total || 0,
// //           }));
// //         }
// //       }

// //       if (logsRes.ok) {
// //         const logsData = await logsRes.json();
// //         if (logsData.success) {
// //           setRecentLogs(logsData.data?.logs || []);
// //           setStats((prev) => ({
// //             ...prev,
// //             totalAuditLogs: logsData.data?.pagination?.total || 0,
// //           }));
// //         }
// //       }
// //     } catch (err) {
// //       console.error('Failed to load admin dashboard metrics:', err);
// //       setError('Unable to load dashboard metrics. Check network connection.');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   if (loading) {
// //     return (
// //       <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
// //         <div className="flex items-center gap-3">
// //           <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
// //           <span className="text-zinc-400 font-medium">Loading Admin Dashboard...</span>
// //         </div>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
// //       {/* Header */}
// //       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
// //         <div>
// //           <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
// //             Admin Overview
// //           </h1>
// //           <p className="text-zinc-400 text-sm mt-1">
// //             Platform metrics, active public listings, and system security audit logs.
// //           </p>
// //         </div>
// //         <button
// //           onClick={fetchDashboardData}
// //           className="self-start md:self-auto px-4 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded-lg transition-colors flex items-center gap-2"
// //         >
// //           <span>↻</span> Refresh
// //         </button>
// //       </div>

// //       {error && (
// //         <div className="mb-6 p-4 bg-red-950/40 border border-red-800/50 rounded-xl text-red-300 text-sm">
// //           {error}
// //         </div>
// //       )}

// //       {/* Overview Stat Cards */}
// //       <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
// //         <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
// //           <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
// //             <span>Approved Active Jobs</span>
// //             <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
// //           </div>
// //           <div className="mt-4 flex items-baseline justify-between">
// //             <span className="text-3xl font-extrabold text-white">{stats.approvedJobsCount}</span>
// //             <Link
// //               to="/jobs"
// //               className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
// //             >
// //               View Jobs Feed →
// //             </Link>
// //           </div>
// //         </div>

// //         <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
// //           <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
// //             <span>Audit Trail Entries</span>
// //             <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
// //           </div>
// //           <div className="mt-4 flex items-baseline justify-between">
// //             <span className="text-3xl font-extrabold text-white">{stats.totalAuditLogs}</span>
// //             <Link
// //               to="/admin/audit-logs"
// //               className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
// //             >
// //               Full Log History →
// //             </Link>
// //           </div>
// //         </div>
// //       </div>

// //       {/* Recent Audit Trail Feed */}
// //       <div>
// //         <div className="flex items-center justify-between mb-4">
// //           <h2 className="text-lg font-semibold text-white">Recent System Activities</h2>
// //           <Link
// //             to="/admin/audit-logs"
// //             className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
// //           >
// //             View all logs →
// //           </Link>
// //         </div>

// //         <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden">
// //           {recentLogs.length === 0 ? (
// //             <div className="p-8 text-center text-zinc-500 text-sm">
// //               No audit activities recorded or restricted permissions.
// //             </div>
// //           ) : (
// //             <div className="divide-y divide-zinc-800/60">
// //               {recentLogs.map((log) => (
// //                 <div key={log._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-900/60 transition-colors">
// //                   <div>
// //                     <div className="flex items-center gap-2">
// //                       <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded">
// //                         {log.action}
// //                       </span>
// //                       <span className="text-xs text-zinc-400">
// //                         by <strong className="text-zinc-200">{log.performedBy?.fullName || log.performedBy?.email || 'System'}</strong>
// //                       </span>
// //                     </div>
// //                     {log.details && <p className="text-xs text-zinc-300 mt-1">{log.details}</p>}
// //                   </div>
// //                   <span className="text-[11px] text-zinc-500 shrink-0">
// //                     {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
// //                   </span>
// //                 </div>
// //               ))}
// //             </div>
// //           )}
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }


// // import React, { useState, useEffect } from 'react';
// // import { Link } from 'react-router-dom';
// // import { apiFetch } from '../../lib/apiClient';

// // export default function AdminDashboard() {
// //   const [stats, setStats] = useState({
// //     totalUsers: 0,
// //     totalJobs: 0,
// //     pendingJobs: 0,
// //     totalAppeals: 0,
// //   });
// //   const [recentLogs, setRecentLogs] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState(null);

// //   useEffect(() => {
// //     fetchDashboardData();
// //   }, []);

// //   const fetchDashboardData = async () => {
// //     try {
// //       setLoading(true);
// //       setError(null);

// //       // Fetch pending moderation queue counts and recent audit logs in parallel
// //       const [queueRes, logsRes] = await Promise.all([
// //         apiFetch('/jobs/platform?limit=1'),
// //         apiFetch('/audit-logs?limit=5')
// //       ]);

// //       if (queueRes.ok) {
// //         const queueData = await queueRes.json();
// //         if (queueData.success) {
// //           setStats((prev) => ({
// //             ...prev,
// //             pendingJobs: queueData.data.counts?.pending || 0,
// //             totalJobs: queueData.data.pagination?.total || 0,
// //           }));
// //         }
// //       }

// //       if (logsRes.ok) {
// //         const logsData = await logsRes.json();
// //         if (logsData.success) {
// //           setRecentLogs(logsData.data.logs || []);
// //         }
// //       }
// //     } catch (err) {
// //       console.error('Failed to load admin dashboard:', err);
// //       setError('Failed to load dashboard metrics. Please check connection.');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   if (loading) {
// //     return (
// //       <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
// //         <div className="flex items-center gap-3">
// //           <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
// //           <span className="text-zinc-400 font-medium">Loading Admin Dashboard...</span>
// //         </div>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
// //       {/* Header */}
// //       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
// //         <div>
// //           <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
// //             Admin Overview
// //           </h1>
// //           <p className="text-zinc-400 text-sm mt-1">
// //             Monitor key metrics, moderate posted jobs, and review platform activities.
// //           </p>
// //         </div>
// //         <button
// //           onClick={fetchDashboardData}
// //           className="self-start md:self-auto px-4 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded-lg transition-colors flex items-center gap-2"
// //         >
// //           <span>↻</span> Refresh Data
// //         </button>
// //       </div>

// //       {error && (
// //         <div className="mb-6 p-4 bg-red-950/40 border border-red-800/50 rounded-xl text-red-300 text-sm">
// //           {error}
// //         </div>
// //       )}

// //       {/* Overview Stat Cards */}
// //       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
// //         <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
// //           <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
// //             <span>Pending Moderation</span>
// //             <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
// //           </div>
// //           <div className="mt-4 flex items-baseline justify-between">
// //             <span className="text-3xl font-extrabold text-white">{stats.pendingJobs}</span>
// //             <Link
// //               to="/admin/moderation"
// //               className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
// //             >
// //               Review Queue →
// //             </Link>
// //           </div>
// //         </div>

// //         <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
// //           <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
// //             <span>Total Jobs Posted</span>
// //             <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
// //           </div>
// //           <div className="mt-4 flex items-baseline justify-between">
// //             <span className="text-3xl font-extrabold text-white">{stats.totalJobs}</span>
// //             <span className="text-xs text-zinc-500">Platform-wide</span>
// //           </div>
// //         </div>

// //         <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
// //           <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
// //             <span>Audit Logging</span>
// //             <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
// //           </div>
// //           <div className="mt-4 flex items-baseline justify-between">
// //             <span className="text-3xl font-extrabold text-white">{recentLogs.length}</span>
// //             <Link
// //               to="/admin/audit-logs"
// //               className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
// //             >
// //               View All Logs →
// //             </Link>
// //           </div>
// //         </div>
// //       </div>

// //       {/* Quick Action Navigation */}
// //       <div className="mb-10">
// //         <h2 className="text-lg font-semibold text-white mb-4">Management Modules</h2>
// //         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
// //           <Link
// //             to="/admin/moderation"
// //             className="p-5 bg-zinc-900/40 hover:bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl transition-all group"
// //           >
// //             <div className="flex items-center justify-between mb-2">
// //               <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors">
// //                 Job Moderation Queue
// //               </h3>
// //               <span className="text-xs px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full font-medium">
// //                 {stats.pendingJobs} Action Required
// //               </span>
// //             </div>
// //             <p className="text-xs text-zinc-400">
// //               Approve, flag, or reject incoming job postings submitted by employers.
// //             </p>
// //           </Link>

// //           <Link
// //             to="/admin/audit-logs"
// //             className="p-5 bg-zinc-900/40 hover:bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl transition-all group"
// //           >
// //             <div className="flex items-center justify-between mb-2">
// //               <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors">
// //                 Audit Trail Logs
// //               </h3>
// //               <span className="text-xs px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full font-medium">
// //                 System History
// //               </span>
// //             </div>
// //             <p className="text-xs text-zinc-400">
// //               Track administrative actions, user moderations, and security events.
// //             </p>
// //           </Link>
// //         </div>
// //       </div>

// //       {/* Recent Audit Activity Feed */}
// //       <div>
// //         <div className="flex items-center justify-between mb-4">
// //           <h2 className="text-lg font-semibold text-white">Recent Admin Activities</h2>
// //           <Link
// //             to="/admin/audit-logs"
// //             className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
// //           >
// //             View full log history →
// //           </Link>
// //         </div>

// //         <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden">
// //           {recentLogs.length === 0 ? (
// //             <div className="p-8 text-center text-zinc-500 text-sm">
// //               No recent audit activity recorded yet.
// //             </div>
// //           ) : (
// //             <div className="divide-y divide-zinc-800/60">
// //               {recentLogs.map((log) => (
// //                 <div key={log._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-900/60 transition-colors">
// //                   <div>
// //                     <div className="flex items-center gap-2">
// //                       <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded">
// //                         {log.action}
// //                       </span>
// //                       <span className="text-xs text-zinc-400">
// //                         by <strong className="text-zinc-200">{log.performedBy?.fullName || log.performedBy?.email || 'Admin'}</strong>
// //                       </span>
// //                     </div>
// //                     <p className="text-xs text-zinc-300 mt-1">{log.details}</p>
// //                   </div>
// //                   <span className="text-[11px] text-zinc-500 shrink-0">
// //                     {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
// //                   </span>
// //                 </div>
// //               ))}
// //             </div>
// //           )}
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }