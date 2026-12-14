// src/pages/admin/AdminDashboard.jsx
import { useState } from "react";
import {
  useSystemStats,
  useAuditLogs,
  useModerationQueueCounts,
  // useJobsList,
  // useCvsList,
  useSuspendUser,
  usePromoteUser,
  useDemoteUser,
  // useModerateJob,
  useRoles,
} from "../../hooks/useAdmin";
import { MODERATION_STATUSES } from "../../services/admin.service";
import UsersListPanel from "./UsersListPanel";
import JobsListPanel from "./JobsListPanel";
import CvsListPanel from "./CvsListPanel";
import TestimonialsAdminPanel from "./TestimonialsPanel";

import { useAuth } from "../../context/AuthContext";
import AppealsListPanel from "./AppealsListPanel";
import EmployerVerificationsPanel from "../Employer/EmployerVerification/EmployerVerificationsPanel";
import SubscriptionPlansPanel from "./SubscriptionPlansPanel";
import SubscriptionsAdminPanel from "./SubscriptionsAdminPanel";

// ─── Small presentational pieces ────────────────────────────────────────────

function StatTile({ label, value, loading }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">
        {loading ? (
          <span className="inline-block h-8 w-16 animate-pulse rounded bg-slate-200" />
        ) : (
          (value ?? 0).toLocaleString()
        )}
      </p>
    </div>
  );
}

/**
 * One error component for the whole page. 429 gets its own copy because
 * "too many requests" needs a different instruction than "try again".
 */
function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  const isRateLimited = error.status === 429;
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <p>{error.message}</p>
      {!isRateLimited && onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 font-medium underline hover:no-underline"
        >
          Try again
        </button>
      )}
    </div>
  );
}

// ─── Stats ──────────────────────────────────────────────────────────────────

function StatsPanel() {
  const { data, loading, error, refetch } = useSystemStats();
  const {
    data: queueCounts,
    loading: queueLoading,
    error: queueError,
    refetch: refetchQueue,
  } = useModerationQueueCounts();

  // Two independent panels, two independent error states — a stats outage
  // shouldn't take down the jobs tile and vice versa.
  if (error) return <ErrorNote error={error} onRetry={refetch} />;
  if (queueError) return <ErrorNote error={queueError} onRetry={refetchQueue} />;

  const unverified = data
    ? Math.max(0, data.totalUsers - data.verifiedUsers)
    : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-4">
      <StatTile label="Total users" value={data?.totalUsers} loading={loading} />
      <StatTile
        label="Verified"
        value={data?.verifiedUsers}
        loading={loading}
      />
      <StatTile label="Awaiting verification" value={unverified} loading={loading} />
      <StatTile
        label="Approved active jobs"
        value={queueCounts?.counts?.approved}
        loading={queueLoading}
      />
    </div>
  );
}

// ─── User actions ───────────────────────────────────────────────────────────

/**
 * Takes a raw user ID because there's no list-users endpoint yet. Once you
 * add GET /admin/users, this panel becomes a row action in a table and the
 * ID input disappears.
 */
function UserActionsPanel({ isSuperAdmin }) {
  const [userId, setUserId] = useState("");
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState(null);
  const [showUsersList, setShowUsersList] = useState(false);

  const suspend = useSuspendUser();
  const promote = usePromoteUser();
  const demote = useDemoteUser();

  const busy = suspend.pending || promote.pending || demote.pending;
  const idLooksValid = /^[a-f\d]{24}$/i.test(userId.trim());

  const handle = async (label, mutation, args) => {
    setNotice(null);
    const { ok, data, error } = await mutation.run(args);
    setNotice(
      ok
        ? { tone: "ok", text: `${label} — roles are now ${(data?.roles ?? []).join(", ") || "unchanged"}.` }
        : { tone: "bad", text: error.message }
    );
  };

  return (
    <>
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">User actions</h2>
        <p className="mt-1 text-sm text-slate-500">
          Paste a user ID to suspend an account or change its roles.
        </p>

        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="text-sm text-slate-700">User ID</span>
            <input
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="6a701acf543e086fe5f6c82a"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm
                       focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
            {userId && !idLooksValid && (
              <span className="mt-1 block text-xs text-amber-700">
                That isn't a 24-character ObjectId — the server will reject it.
              </span>
            )}
          </label>

          <label className="block">
            <span className="text-sm text-slate-700">Reason</span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Violating the code of conduct"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm
                       focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
            <span className="mt-1 block text-xs text-slate-500">
              Stored on the account and written to the audit log.
            </span>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            disabled={!idLooksValid || busy}
            onClick={() =>
              handle("Account suspended", suspend, {
                userId: userId.trim(),
                isSuspended: true,
                suspensionReason: reason,
              })
            }
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white
                     hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {suspend.pending ? "Suspending…" : "Suspend account"}
          </button>

          <button
            disabled={!idLooksValid || busy}
            onClick={() =>
              handle("Account reactivated", suspend, {
                userId: userId.trim(),
                isSuspended: false,
                suspensionReason: reason,
              })
            }
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
                     hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reactivate account
          </button>

          {isSuperAdmin && (
            <>
              <button
                disabled={!idLooksValid || busy}
                onClick={() =>
                  handle("Admin role granted", promote, {
                    userId: userId.trim(),
                    roleToAdd: "admin",
                  })
                }
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
                         hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Make admin
              </button>
              <button
                disabled={!idLooksValid || busy}
                onClick={() =>
                  handle("Admin role removed", demote, { userId: userId.trim() })
                }
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
                         hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Remove admin
              </button>
            </>
          )}

          <button
            onClick={() => setShowUsersList((v) => !v)}
            className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
                     hover:bg-slate-50"
          >
            {showUsersList ? "Hide list of users" : "See list of users"}
          </button>
        </div>

        {notice && (
          <p
            className={`mt-3 text-sm ${notice.tone === "ok" ? "text-emerald-700" : "text-red-700"
              }`}
          >
            {notice.text}
          </p>
        )}
      </section>
      {showUsersList && <UsersListPanel isSuperAdmin={isSuperAdmin} />}
    </>
  );
}

// ─── Audit log ──────────────────────────────────────────────────────────────

function AuditLogPanel() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useAuditLogs({ page, limit: 20 });

  const logs = data?.logs ?? [];
  const pages = data?.pagination?.pages ?? 1;

  return (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-900">Audit log</h2>
        {data?.pagination?.total != null && (
          <span className="text-sm text-slate-500">
            {data.pagination.total.toLocaleString()} entries
          </span>
        )}
      </div>

      <div className="p-5">
        {error ? (
          <ErrorNote error={error} onRetry={refetch} />
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <p className="text-sm text-slate-500">
            No admin actions recorded yet. Suspending an account or moderating a
            job will show up here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="pb-2 pr-4 font-medium">Action</th>
                  <th className="pb-2 pr-4 font-medium">Performed by</th>
                  <th className="pb-2 pr-4 font-medium">Reason</th>
                  <th className="pb-2 font-medium">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td className="py-3 pr-4 text-slate-900">
                      {String(log.action || "").replace(/_/g, " ").toLowerCase()}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {log.performedBy?.fullName ||
                        log.performedBy?.email ||
                        "Unknown"}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {log.reason || "—"}
                    </td>
                    <td className="py-3 whitespace-nowrap text-slate-500">
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && !error && (
          <div className="mt-4 flex items-center gap-3">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm
                         hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {pages}
            </span>
            <button
              disabled={page >= pages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm
                         hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { user } = useAuth();
  const { isAdmin, isSuperAdmin } = useRoles(user);
  const [showJobsList, setShowJobsList] = useState(false);
  const [showCvsList, setShowCvsList] = useState(false);
  const [showAppealsList, setShowAppealsList] = useState(false);
  const [showVerifications, setShowVerifications] = useState(false);
  const [showTestimonials, setShowTestimonials] = useState(false);
  const [showSubscriptionPlans, setShowSubscriptionPlans] = useState(false);
  const [showSubscriptions, setShowSubscriptions] = useState(false);
  // Belt and braces — your route guard should already have caught this.
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <h1 className="text-lg font-semibold text-slate-900">
          Admin access required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This area is limited to platform administrators.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <header>
        <h1 className="text-xl font-semibold text-slate-900">Administration</h1>
        <p className="mt-1 text-sm text-slate-600">
          Signed in as {user?.email} · {isSuperAdmin ? "super admin" : "admin"}
        </p>
      </header>

      <StatsPanel />
      <UserActionsPanel isSuperAdmin={isSuperAdmin} />

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setShowJobsList((v) => !v)}
          className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
                     hover:bg-slate-50"
        >
          {showJobsList ? "Hide list of jobs" : "See list of jobs"}
        </button>
        <button
          onClick={() => setShowCvsList((v) => !v)}
          className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
                     hover:bg-slate-50"
        >
          {showCvsList ? "Hide list of CVs" : "See list of CVs"}
        </button>

        <button
          onClick={() => setShowAppealsList((v) => !v)}
          className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
                     hover:bg-slate-50"
        >
          {showAppealsList ? "Hide list of Appeals" : "See list of Appeals"}
        </button>
        <button
          onClick={() => setShowVerifications((v) => !v)}
          className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
             hover:bg-slate-50"
        >
          {showVerifications ? "Hide employer verifications" : "See employer verifications"}
        </button>
        <button
          type="button"
          onClick={() => setShowTestimonials((current) => !current)}
          aria-expanded={showTestimonials}
          className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
        >
          {showTestimonials
            ? "Hide testimonials"
            : "Manage testimonials"}
        </button>
        <button
          type="button"
          onClick={() => setShowSubscriptionPlans((current) => !current)}
          aria-expanded={showSubscriptionPlans}
          className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
        >
          {showSubscriptionPlans
            ? "Hide subscription plans"
            : "Manage subscription plans"}
        </button>

        <button
          type="button"
          onClick={() => setShowSubscriptions((prev) => !prev)}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          {showSubscriptions ? "Hide Subscriptions" : "Manage Subscriptions"}
        </button>

      </div>

      {showJobsList && <JobsListPanel />}
      {showCvsList && <CvsListPanel />}
      {showAppealsList && <AppealsListPanel />}
      {showVerifications && <EmployerVerificationsPanel />}
      {showTestimonials && <TestimonialsAdminPanel />}
      {showSubscriptionPlans && <SubscriptionPlansPanel />}
      {showSubscriptions && <SubscriptionsAdminPanel />}


      {/* audit-logs is requireRole("super_admin") — don't render it for a
          plain admin, or you'll show them a guaranteed 403 that also eats
          one of their 15 rate-limited requests. */}
      {isSuperAdmin && <AuditLogPanel />}
    </div>
  );
}


// // src/pages/admin/AdminDashboard.jsx
// import { useState } from "react";
// import {
//   useSystemStats,
//   useAuditLogs,
//   useModerationQueueCounts,
//   useSuspendUser,
//   usePromoteUser,
//   useDemoteUser,
//   useRoles,
// } from "../../hooks/useAdmin";
// import UsersListPanel from "./UsersListPanel";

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

//       {/* audit-logs is requireRole("super_admin") — don't render it for a
//           plain admin, or you'll show them a guaranteed 403 that also eats
//           one of their 15 rate-limited requests. */}
//       {isSuperAdmin && <AuditLogPanel />}
//     </div>
//   );
// }

// // src/pages/admin/AdminDashboard.jsx
// import { useState } from "react";
// import {
//   useSystemStats,
//   useAuditLogs,
//   useModerationQueueCounts,
//   useSuspendUser,
//   usePromoteUser,
//   useDemoteUser,
//   useRoles,
// } from "../../hooks/useAdmin";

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

//             <button className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900
//                          hover:bg-slate-50">See List of Users</button>
//           </>
//         )}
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

//       {/* audit-logs is requireRole("super_admin") — don't render it for a
//           plain admin, or you'll show them a guaranteed 403 that also eats
//           one of their 15 rate-limited requests. */}
//       {isSuperAdmin && <AuditLogPanel />}
//     </div>
//   );
// }


// // src/pages/admin/AdminDashboard2.jsx
// import { useState } from "react";
// import {
//   useSystemStats,
//   useAuditLogs,
//   useSuspendUser,
//   usePromoteUser,
//   useDemoteUser,
//   useRoles,
//   usePlatformJobs,
// } from "../../hooks/useAdmin";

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

// //   const jobsData = usePlatformJobs();
//   const { data: jobs, loading: jobsLoading } = usePlatformJobs();


// //   console.log(jobsData);

//   if (error) return <ErrorNote error={error} onRetry={refetch} />;

//   const unverified = data
//     ? Math.max(0, data.totalUsers - data.verifiedUsers)
//     : 0;

//     // const verifiedJobs = jobsData?.data?.length?? 0;
//     const verifiedJobs = jobs?.length ?? 0;
//     console.log(verifiedJobs);
//     // const verifiedJobs =

//   return (
//     <div className="grid gap-4 sm:grid-cols-3">
//       <StatTile label="Total users" value={data?.totalUsers} loading={loading} />
//       <StatTile
//         label="Verified"
//         value={data?.verifiedUsers}
//         loading={loading}
//       />
//       <StatTile label="Awaiting verification" value={unverified} loading={loading} />

//       {/* <StatTile label="Approved Active Jobs" value={verifiedJobs} loading={loading} /> */}
//         <StatTile
//         label="Approved Active Jobs"
//         value={verifiedJobs}
//         loading={jobsLoading}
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

// export default function AdminDashboard2() {
//   const { user } = useAuth();
//   const { isAdmin, isSuperAdmin } = useRoles(user);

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

//       {/* audit-logs is requireRole("super_admin") — don't render it for a
//           plain admin, or you'll show them a guaranteed 403 that also eats
//           one of their 15 rate-limited requests. */}
//       {isSuperAdmin && <AuditLogPanel />}
//     </div>
//   );
// }