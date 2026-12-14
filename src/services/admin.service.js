// src/services/admin.service.js
//
// Rewritten against src/lib/apiClient.js's `apiFetch`, which wraps the
// native fetch (not axios). apiFetch already attaches the Authorization
// header and handles the 401/TOKEN_EXPIRED redirect — this file's only
// job is turning its Response objects into data or errors.
import { apiFetch } from "../lib/apiClient";

/**
 * apiFetch returns a Response (or undefined, if it already redirected on
 * an expired token). Read the JSON body, unwrap `data`, and throw a clean
 * Error on any non-2xx status — mirroring what a caller would expect from
 * a typical axios-style client.
 */
async function unwrap(res) {
  if (!res) {
    // apiFetch already redirected to /login on an expired token.
    // Throw so callers' .catch/error state doesn't have to special-case
    // "undefined response" separately from a real failure.
    throw new Error("Session expired.");
  }

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const fallbacks = {
      401: "Your session has expired. Sign in again to continue.",
      403: "You don't have permission to do that.",
      404: "That record no longer exists.",
      409: body.message || "That action has already been taken.",
      429: "You've made too many admin requests. Wait a few minutes and retry.",
    };
    const error = new Error(
      body.message || fallbacks[res.status] || "Something went wrong reaching the server."
    );
    error.status = res.status;
    throw error;
  }

  return body.data ?? body;
}

const get = (path) => apiFetch(path).then(unwrap);
const patch = (path, payload) =>
  apiFetch(path, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }).then(unwrap);

// ─── Reads ──────────────────────────────────────────────────────────────────

/** GET /admin/stats → { totalUsers, verifiedUsers } */
export const getSystemStats = () => get("/admin/stats");

/**
 * GET /admin/jobs → { count, data: jobs[] } — ALL jobs, every moderation
 * status, no filtering. Useful for a future full jobs table; not what you
 * want for a single "approved jobs" tile — use getModerationQueueCounts for that.
 */
export const getAllPlatformJobs = () => get("/admin/jobs");

/**
 * GET /admin/cvs → { count, data: cvs[] }
 * Field names on each CV are a guess — paste cv.model.js to correct getAllCVs
 * mapping in CvsListPanel if these are wrong.
 */
export const getAllCVs = () => get("/admin/cvs");

/**
 * GET /admin/users?role=&isSuspended=&search=&page=&limit=
 * → { users, pagination: { total, page, limit, totalPages } }
 */
export const getUsersList = ({
  page = 1,
  limit = 20,
  search = "",
  role = "",
  isSuspended = "",
} = {}) => {
  const params = new URLSearchParams({ page, limit });
  if (search) params.set("search", search);
  if (role) params.set("role", role);
  if (isSuspended !== "") params.set("isSuspended", isSuspended);
  return get(`/admin/users?${params.toString()}`);
};

/**
 * GET /admin/audit-logs?page=&limit= → { logs, pagination }
 * super_admin only.
 */
export const getAuditLogs = ({ page = 1, limit = 20 } = {}) =>
  get(`/admin/audit-logs?page=${page}&limit=${limit}`);

/**
 * GET /admin/queue?status=all → { jobs, counts: { pending, flagged, approved, rejected }, pagination }
 * `counts` is server-computed across ALL jobs regardless of `status` filter or
 * pagination — it's the right source for a dashboard tile, no client-side
 * filtering of a full job list needed. limit=1 keeps the payload small since
 * we only want `counts`, not the `jobs` array, for this call.
 */
export const getModerationQueueCounts = () =>
  get("/admin/queue?status=all&limit=1");

// ─── Mutations ──────────────────────────────────────────────────────────────

/** PATCH /admin/users/:userId/suspend — pass isSuspended explicitly, don't rely on toggling. */
export const setUserSuspension = ({ userId, isSuspended, suspensionReason }) =>
  patch(`/admin/users/${userId}/suspend`, { isSuspended, suspensionReason });

/** PATCH /admin/users/:userId/promote-admin (super_admin only) */
export const promoteUser = ({ userId, roleToAdd = "admin" }) =>
  patch(`/admin/users/${userId}/promote-admin`, { roleToAdd });

/** PATCH /admin/users/:userId/demote-admin (super_admin only) — no body needed. */
export const demoteUser = ({ userId }) =>
  patch(`/admin/users/${userId}/demote-admin`, {});

export const MODERATION_STATUSES = ["approved", "rejected", "flagged", "pending"];

/** PATCH /admin/jobs/:jobId/moderate */
export const moderateJob = ({ jobId, moderationStatus, moderationReason }) =>
  patch(`/admin/jobs/${jobId}/moderate`, { moderationStatus, moderationReason });

/**
 * GET /admin/cvs → { count, data: cvs[] } (unwrapped to just the array).
 * No filters or pagination on this route yet — fetches everything.
 */
export const getAllCvs = () => get("/admin/cvs");

/**
 * GET /admin/appeals?status=&page=&limit= → { appeals, pagination }
 * status defaults to "pending" server-side if omitted — pass "all" explicitly
 * to see every status.
 */
export const getAppealsList = ({ page = 1, limit = 20, status = "pending" } = {}) =>
  get(`/admin/appeals?status=${status}&page=${page}&limit=${limit}`);

export const APPEAL_STATUSES = ["pending", "under_review", "approved", "rejected"];

/**
 * PATCH /appeal/:appealId/review
 * status and adminNotes are both required by the controller — it 400s
 * without adminNotes, and 400s again if the appeal is already
 * approved/rejected (finalized appeals can't be re-reviewed).
 */
export const reviewAppeal = ({ appealId, status, adminNotes }) =>
  patch(`/appeal/${appealId}/review`, { status, adminNotes });

const post = (path, payload) =>
  apiFetch(path, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(unwrap);


// ─── Subscription Plan Management ──────────────────────────────────────────

export const getAdminSubscriptionPlans = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return get(`/admin/subscription-plans${qs ? `?${qs}` : ""}`).then(
    (d) => d?.plans ?? []
  );
};

export const getAdminSubscriptionPlan = (planId) =>
  get(`/admin/subscription-plans/${planId}`).then((d) => d?.plan ?? null);

export const createAdminSubscriptionPlan = (payload) =>
  post("/admin/subscription-plans", payload).then((d) => d?.plan ?? d);

export const updateAdminSubscriptionPlan = ({ planId, ...payload }) =>
  patch(`/admin/subscription-plans/${planId}`, payload).then((d) => d?.plan ?? d);

export const setAdminSubscriptionPlanStatus = ({ planId, isActive }) =>
  patch(`/admin/subscription-plans/${planId}/status`, { isActive }).then(
    (d) => d?.plan ?? d
  );

export const setAdminSubscriptionPlanPublication = ({ planId, isPublished }) =>
  patch(`/admin/subscription-plans/${planId}/publish`, { isPublished }).then(
    (d) => d?.plan ?? d
  );


 // Individual user subscription management

  export const getAdminSubscriptions = (params = {}) => {
  const qs = new URLSearchParams(params).toString();

  return get(`/admin/subscriptions${qs ? `?${qs}` : ""}`);
};

export const getAdminSubscription = (subscriptionId) =>
  get(`/admin/subscriptions/${subscriptionId}`);

// src/services/admin.service.js
//
// Rewritten against src/lib/apiClient.js's `apiFetch`, which wraps the
// native fetch (not axios). apiFetch already attaches the Authorization
// header and handles the 401/TOKEN_EXPIRED redirect — this file's only
// job is turning its Response objects into data or errors.
// import { apiFetch } from "../lib/apiClient";

// /**
//  * apiFetch returns a Response (or undefined, if it already redirected on
//  * an expired token). Read the JSON body, unwrap `data`, and throw a clean
//  * Error on any non-2xx status — mirroring what a caller would expect from
//  * a typical axios-style client.
//  */
// async function unwrap(res) {
//   if (!res) {
//     // apiFetch already redirected to /login on an expired token.
//     // Throw so callers' .catch/error state doesn't have to special-case
//     // "undefined response" separately from a real failure.
//     throw new Error("Session expired.");
//   }

//   const body = await res.json().catch(() => ({}));

//   if (!res.ok) {
//     const fallbacks = {
//       401: "Your session has expired. Sign in again to continue.",
//       403: "You don't have permission to do that.",
//       404: "That record no longer exists.",
//       409: body.message || "That action has already been taken.",
//       429: "You've made too many admin requests. Wait a few minutes and retry.",
//     };
//     const error = new Error(
//       body.message || fallbacks[res.status] || "Something went wrong reaching the server."
//     );
//     error.status = res.status;
//     throw error;
//   }

//   return body.data ?? body;
// }

// const get = (path) => apiFetch(path).then(unwrap);
// const patch = (path, payload) =>
//   apiFetch(path, {
//     method: "PATCH",
//     body: JSON.stringify(payload),
//   }).then(unwrap);

// // ─── Reads ──────────────────────────────────────────────────────────────────

// /** GET /admin/stats → { totalUsers, verifiedUsers } */
// export const getSystemStats = () => get("/admin/stats");

// /**
//  * GET /admin/jobs → { count, data: jobs[] } — ALL jobs, every moderation
//  * status, no filtering. Useful for a future full jobs table; not what you
//  * want for a single "approved jobs" tile — use getModerationQueueCounts for that.
//  */
// export const getAllPlatformJobs = () => get("/admin/jobs");

// /**
//  * GET /admin/cvs → { count, data: cvs[] }
//  * Field names on each CV are a guess — paste cv.model.js to correct getAllCVs
//  * mapping in CvsListPanel if these are wrong.
//  */
// export const getAllCVs = () => get("/admin/cvs");

// /**
//  * GET /admin/users?role=&isSuspended=&search=&page=&limit=
//  * → { users, pagination: { total, page, limit, totalPages } }
//  */
// export const getUsersList = ({
//   page = 1,
//   limit = 20,
//   search = "",
//   role = "",
//   isSuspended = "",
// } = {}) => {
//   const params = new URLSearchParams({ page, limit });
//   if (search) params.set("search", search);
//   if (role) params.set("role", role);
//   if (isSuspended !== "") params.set("isSuspended", isSuspended);
//   return get(`/admin/users?${params.toString()}`);
// };

// /**
//  * GET /admin/audit-logs?page=&limit= → { logs, pagination }
//  * super_admin only.
//  */
// export const getAuditLogs = ({ page = 1, limit = 20 } = {}) =>
//   get(`/admin/audit-logs?page=${page}&limit=${limit}`);

// /**
//  * GET /admin/queue?status=all → { jobs, counts: { pending, flagged, approved, rejected }, pagination }
//  * `counts` is server-computed across ALL jobs regardless of `status` filter or
//  * pagination — it's the right source for a dashboard tile, no client-side
//  * filtering of a full job list needed. limit=1 keeps the payload small since
//  * we only want `counts`, not the `jobs` array, for this call.
//  */
// export const getModerationQueueCounts = () =>
//   get("/admin/queue?status=all&limit=1");

// // ─── Mutations ──────────────────────────────────────────────────────────────

// /** PATCH /admin/users/:userId/suspend — pass isSuspended explicitly, don't rely on toggling. */
// export const setUserSuspension = ({ userId, isSuspended, suspensionReason }) =>
//   patch(`/admin/users/${userId}/suspend`, { isSuspended, suspensionReason });

// /** PATCH /admin/users/:userId/promote-admin (super_admin only) */
// export const promoteUser = ({ userId, roleToAdd = "admin" }) =>
//   patch(`/admin/users/${userId}/promote-admin`, { roleToAdd });

// /** PATCH /admin/users/:userId/demote-admin (super_admin only) — no body needed. */
// export const demoteUser = ({ userId }) =>
//   patch(`/admin/users/${userId}/demote-admin`, {});

// export const MODERATION_STATUSES = ["approved", "rejected", "flagged", "pending"];

// /** PATCH /admin/jobs/:jobId/moderate */
// export const moderateJob = ({ jobId, moderationStatus, moderationReason }) =>
//   patch(`/admin/jobs/${jobId}/moderate`, { moderationStatus, moderationReason });

// /**
//  * GET /admin/cvs → { count, data: cvs[] } (unwrapped to just the array).
//  * No filters or pagination on this route yet — fetches everything.
//  */
// export const getAllCvs = () => get("/admin/cvs"); // TODO: add pagination for cvs and jobs later on

// export const getAllAppeals = ({ page = 1, limit = 20 } = {}) => get(`/admin/appeals?page=${page}&limit=${limit}`);


// // src/services/admin.service.js
// //
// // Rewritten against src/lib/apiClient.js's `apiFetch`, which wraps the
// // native fetch (not axios). apiFetch already attaches the Authorization
// // header and handles the 401/TOKEN_EXPIRED redirect — this file's only
// // job is turning its Response objects into data or errors.
// import { apiFetch } from "../lib/apiClient";

// /**
//  * apiFetch returns a Response (or undefined, if it already redirected on
//  * an expired token). Read the JSON body, unwrap `data`, and throw a clean
//  * Error on any non-2xx status — mirroring what a caller would expect from
//  * a typical axios-style client.
//  */
// async function unwrap(res) {
//   if (!res) {
//     // apiFetch already redirected to /login on an expired token.
//     // Throw so callers' .catch/error state doesn't have to special-case
//     // "undefined response" separately from a real failure.
//     throw new Error("Session expired.");
//   }

//   const body = await res.json().catch(() => ({}));

//   if (!res.ok) {
//     const fallbacks = {
//       401: "Your session has expired. Sign in again to continue.",
//       403: "You don't have permission to do that.",
//       404: "That record no longer exists.",
//       409: body.message || "That action has already been taken.",
//       429: "You've made too many admin requests. Wait a few minutes and retry.",
//     };
//     const error = new Error(
//       body.message || fallbacks[res.status] || "Something went wrong reaching the server."
//     );
//     error.status = res.status;
//     throw error;
//   }

//   return body.data ?? body;
// }

// const get = (path) => apiFetch(path).then(unwrap);
// const patch = (path, payload) =>
//   apiFetch(path, {
//     method: "PATCH",
//     body: JSON.stringify(payload),
//   }).then(unwrap);

// // ─── Reads ──────────────────────────────────────────────────────────────────

// /** GET /admin/stats → { totalUsers, verifiedUsers } */
// export const getSystemStats = () => get("/admin/stats");

// /**
//  * GET /admin/jobs → { count, data: jobs[] } — ALL jobs, every moderation
//  * status, no filtering. Useful for a future full jobs table; not what you
//  * want for a single "approved jobs" tile — use getModerationQueueCounts for that.
//  */
// export const getAllPlatformJobs = () => get("/admin/jobs");

// /**
//  * GET /admin/users?role=&isSuspended=&search=&page=&limit=
//  * → { users, pagination: { total, page, limit, totalPages } }
//  */
// export const getUsersList = ({
//   page = 1,
//   limit = 20,
//   search = "",
//   role = "",
//   isSuspended = "",
// } = {}) => {
//   const params = new URLSearchParams({ page, limit });
//   if (search) params.set("search", search);
//   if (role) params.set("role", role);
//   if (isSuspended !== "") params.set("isSuspended", isSuspended);
//   return get(`/admin/users?${params.toString()}`);
// };

// /**
//  * GET /admin/audit-logs?page=&limit= → { logs, pagination }
//  * super_admin only.
//  */
// export const getAuditLogs = ({ page = 1, limit = 20 } = {}) =>
//   get(`/admin/audit-logs?page=${page}&limit=${limit}`);

// /**
//  * GET /admin/queue?status=all → { jobs, counts: { pending, flagged, approved, rejected }, pagination }
//  * `counts` is server-computed across ALL jobs regardless of `status` filter or
//  * pagination — it's the right source for a dashboard tile, no client-side
//  * filtering of a full job list needed. limit=1 keeps the payload small since
//  * we only want `counts`, not the `jobs` array, for this call.
//  */
// export const getModerationQueueCounts = () =>
//   get("/admin/queue?status=all&limit=1");

// // ─── Mutations ──────────────────────────────────────────────────────────────

// /** PATCH /admin/users/:userId/suspend — pass isSuspended explicitly, don't rely on toggling. */
// export const setUserSuspension = ({ userId, isSuspended, suspensionReason }) =>
//   patch(`/admin/users/${userId}/suspend`, { isSuspended, suspensionReason });

// /** PATCH /admin/users/:userId/promote-admin (super_admin only) */
// export const promoteUser = ({ userId, roleToAdd = "admin" }) =>
//   patch(`/admin/users/${userId}/promote-admin`, { roleToAdd });

// /** PATCH /admin/users/:userId/demote-admin (super_admin only) — no body needed. */
// export const demoteUser = ({ userId }) =>
//   patch(`/admin/users/${userId}/demote-admin`, {});

// export const MODERATION_STATUSES = ["approved", "rejected", "flagged", "pending"];

// /** PATCH /admin/jobs/:jobId/moderate */
// export const moderateJob = ({ jobId, moderationStatus, moderationReason }) =>
//   patch(`/admin/jobs/${jobId}/moderate`, { moderationStatus, moderationReason });


// Before integrating /users endpoint
// src/services/admin.service.js
//
// Rewritten against src/lib/apiClient.js's `apiFetch`, which wraps the
// native fetch (not axios). apiFetch already attaches the Authorization
// header and handles the 401/TOKEN_EXPIRED redirect — this file's only
// job is turning its Response objects into data or errors.
// import { apiFetch } from "../lib/apiClient";

// /**
//  * apiFetch returns a Response (or undefined, if it already redirected on
//  * an expired token). Read the JSON body, unwrap `data`, and throw a clean
//  * Error on any non-2xx status — mirroring what a caller would expect from
//  * a typical axios-style client.
//  */
// async function unwrap(res) {
//   if (!res) {
//     // apiFetch already redirected to /login on an expired token.
//     // Throw so callers' .catch/error state doesn't have to special-case
//     // "undefined response" separately from a real failure.
//     throw new Error("Session expired.");
//   }

//   const body = await res.json().catch(() => ({}));

//   if (!res.ok) {
//     const fallbacks = {
//       401: "Your session has expired. Sign in again to continue.",
//       403: "You don't have permission to do that.",
//       404: "That record no longer exists.",
//       409: body.message || "That action has already been taken.",
//       429: "You've made too many admin requests. Wait a few minutes and retry.",
//     };
//     const error = new Error(
//       body.message || fallbacks[res.status] || "Something went wrong reaching the server."
//     );
//     error.status = res.status;
//     throw error;
//   }

//   return body.data ?? body;
// }

// const get = (path) => apiFetch(path).then(unwrap);
// const patch = (path, payload) =>
//   apiFetch(path, {
//     method: "PATCH",
//     body: JSON.stringify(payload),
//   }).then(unwrap);

// // ─── Reads ──────────────────────────────────────────────────────────────────

// /** GET /admin/stats → { totalUsers, verifiedUsers } */
// export const getSystemStats = () => get("/admin/stats");

// // For getting platform jobs
// export const getPlatformJobsStats = () => get("/admin/jobs");

// /**
//  * GET /admin/audit-logs?page=&limit= → { logs, pagination }
//  * super_admin only.
//  */
// export const getAuditLogs = ({ page = 1, limit = 20 } = {}) =>
//   get(`/admin/audit-logs?page=${page}&limit=${limit}`);


// export const getModerationQueueCounts = () => 
//   get('/admin/queue?status=all&limit=1');

// // ─── Mutations ──────────────────────────────────────────────────────────────

// /** PATCH /admin/users/:userId/suspend — pass isSuspended explicitly, don't rely on toggling. */
// export const setUserSuspension = ({ userId, isSuspended, suspensionReason }) =>
//   patch(`/admin/users/${userId}/suspend`, { isSuspended, suspensionReason });

// /** PATCH /admin/users/:userId/promote-admin (super_admin only) */
// export const promoteUser = ({ userId, roleToAdd = "admin" }) =>
//   patch(`/admin/users/${userId}/promote-admin`, { roleToAdd });

// /** PATCH /admin/users/:userId/demote-admin (super_admin only) — no body needed. */
// export const demoteUser = ({ userId }) =>
//   patch(`/admin/users/${userId}/demote-admin`, {});

// export const MODERATION_STATUSES = ["approved", "rejected", "flagged", "pending"];

// /** PATCH /admin/jobs/:jobId/moderate */
// export const moderateJob = ({ jobId, moderationStatus, moderationReason }) =>
//   patch(`/admin/jobs/${jobId}/moderate`, { moderationStatus, moderationReason });


// // src/services/admin.service.js
// //
// // One function per backend endpoint. No React in here, no state, no toasts.
// // This file's only job is: take plain arguments, call the endpoint, hand back
// // the useful part of the payload (or throw a clean Error).
// //
// // Swap `api` for whatever your axios instance is actually called.
// // import {api} from "../lib/apiClient.js";
// import { apiFetch } from "../lib/apiClient.js";

// /**
//  * Your backend answers with { success, message, data } on every route.
//  * Rather than repeat `res.data.data` and error-shape juggling in 8 places,
//  * unwrap it once here.
//  */
// const unwrap = (res) => res?.data?.data ?? res?.data;

// /**
//  * Turn any axios failure into an Error with a message worth showing a user.
//  * Priority: the backend's own `message`, then a status-specific fallback,
//  * then a generic one. The status is attached so callers can branch on 403/429.
//  */
// const toError = (err) => {
//     const status = err?.response?.status;
//     const backendMessage = err?.response?.data?.message;

//     const fallbacks = {
//         401: "Your session has expired. Sign in again to continue.",
//         403: "You don't have permission to do that.",
//         404: "That record no longer exists.",
//         429: "You've made too many admin requests. Wait a few minutes and retry.",
//     };

//     const error = new Error(
//         backendMessage ||
//         fallbacks[status] ||
//         "Something went wrong reaching the server."
//     );
//     error.status = status;
//     return error;
// };

// /** Wrap a call so every service function fails the same way. */
// const call = async (fn) => {
//     try {
//         return unwrap(await fn());
//     } catch (err) {
//         throw toError(err);
//     }
// };

// // ─── Reads ──────────────────────────────────────────────────────────────────

// /** GET /admin/stats → { totalUsers, verifiedUsers } */
// export const getSystemStats = () => call(() => apiFetch.get("/admin/stats"));

// /**
//  * GET /admin/audit-logs → { logs, pagination: { total, page, pages } }
//  * super_admin only. Your controller reads `page` and `limit` off the query.
//  */
// export const getAuditLogs = ({ page = 1, limit = 20 } = {}) =>
//     call(() => apiFetch.get("/admin/audit-logs", { params: { page, limit } }));

// // ─── Mutations ──────────────────────────────────────────────────────────────

// /**
//  * PATCH /admin/users/:userId/suspend
//  * The controller expects `isSuspended` and `suspensionReason` in the body.
//  * Pass isSuspended explicitly — don't rely on the toggle fallback, it's
//  * unreachable given the 409 guard above it.
//  */
// export const setUserSuspension = ({ userId, isSuspended, suspensionReason }) =>
//     call(() =>
//         apiFetch.patch(`/admin/users/${userId}/suspend`, {
//             isSuspended,
//             suspensionReason,
//         })
//     );

// /**
//  * PATCH /admin/users/:userId/promote-admin  (super_admin only)
//  * Body takes `roleToAdd`, which your controller validates against
//  * ["admin", "employer", "job_seeker"] — note "super_admin" is deliberately
//  * not grantable through this route.
//  */
// export const promoteUser = ({ userId, roleToAdd = "admin" }) =>
//     call(() =>
//         apiFetch.patch(`/admin/users/${userId}/promote-admin`, { roleToAdd })
//     );

// /**
//  * PATCH /admin/users/:userId/demote-admin  (super_admin only)
//  * Takes no body — the controller hardcodes removing the "admin" role.
//  */
// export const demoteUser = ({ userId }) =>
//     call(() => apiFetch.patch(`/admin/users/${userId}/demote-admin`));

// /**
//  * PATCH /admin/jobs/:jobId/moderate
//  * moderationStatus must be one of approved | rejected | flagged | pending.
//  */
// export const MODERATION_STATUSES = [
//     "approved",
//     "rejected",
//     "flagged",
//     "pending",
// ];

// export const moderateJob = ({ jobId, moderationStatus, moderationReason }) =>
//     call(() =>
//         apiFetch.patch(`/admin/jobs/${jobId}/moderate`, {
//             moderationStatus,
//             moderationReason,
//         })
//     );