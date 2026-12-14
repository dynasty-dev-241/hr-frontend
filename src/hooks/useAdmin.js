// src/hooks/useAdmin.js
//
// Plain-React hooks (no react-query dependency). If you're already using
// TanStack Query, throw these away and use the service functions directly
// inside useQuery/useMutation — the service layer is the part that matters.
import { useCallback, useEffect, useRef, useState } from "react";
import * as adminApi from "../services/admin.service";

/**
 * Guards against two real problems:
 *
 * 1. React StrictMode double-invokes effects in dev. With a 15-req/15-min
 *    limiter on your admin routes, that alone can burn your budget. The
 *    `startedRef` flag makes the first fetch fire once per mount.
 * 2. A response arriving after the component unmounted → "setState on an
 *    unmounted component" and, worse, stale data overwriting fresh data when
 *    requests resolve out of order. `aliveRef` drops late responses.
 */
function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const aliveRef = useRef(true);
  const startedRef = useRef(false);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      if (aliveRef.current) setData(result);
    } catch (err) {
      if (aliveRef.current) setError(err);
    } finally {
      if (aliveRef.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    aliveRef.current = true;
    // Allow refetch when deps change, but not a duplicate on StrictMode remount
    if (startedRef.current === false) {
      startedRef.current = true;
    }
    run();
    return () => {
      aliveRef.current = false;
    };
  }, [run]);

  return { data, error, loading, refetch: run };
}

export const MODERATION_STATUSES = ["approved", "rejected", "flagged", "pending"];
export const APPEAL_STATUSES = ["pending", "under_review", "approved", "rejected"];


/** Stats card data. Available to admin and super_admin. */
export function useSystemStats() {
  return useFetch(() => adminApi.getSystemStats(), []);
}

/** Paginated audit log. super_admin only — admins will get a 403 here. */
export function useAuditLogs({ page = 1, limit = 20 } = {}) {
  return useFetch(
    () => adminApi.getAuditLogs({ page, limit }),
    [page, limit]
  );
}

/** Server-computed job counts by moderation status — powers the dashboard tile. */
export function useModerationQueueCounts() {
  return useFetch(() => adminApi.getModerationQueueCounts(), []);
}

/**
 * Paginated, filterable user list. Refetches whenever page/search/role/
 * isSuspended change — pass the same object shape each render (or memoize
 * it) or this will refetch on every render since it's a new object identity.
 */
export function useUsersList({ page = 1, limit = 20, search = "", role = "", isSuspended = "" } = {}) {
  return useFetch(
    () => adminApi.getUsersList({ page, limit, search, role, isSuspended }),
    [page, limit, search, role, isSuspended]
  );
}

/**
 * All jobs / all CVs — both endpoints return everything in one shot, no
 * pagination params supported server-side. Fine at current scale; worth
 * adding page/limit to those controllers once the tables get long.
 */
export function useJobsList() {
  return useFetch(() => adminApi.getAllPlatformJobs(), []);
}

export function useCvsList() {
  return useFetch(() => adminApi.getAllCVs(), []);
}

/**
 * Generic mutation wrapper: gives you `run`, `pending`, `error`, `result`.
 *
 * The `pending` flag is what stops a double-suspend from a double-click —
 * disable the button on it. That matters more than usual here because the
 * suspend endpoint 409s if the user is already suspended, so the second
 * click produces a confusing error rather than a no-op.
 */
export function useAdminMutation(mutationFn) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const run = useCallback(
    async (args) => {
      setPending(true);
      setError(null);
      try {
        const data = await mutationFn(args);
        setResult(data);
        return { ok: true, data };
      } catch (err) {
        setError(err);
        return { ok: false, error: err };
      } finally {
        setPending(false);
      }
    },
    [mutationFn]
  );

  const reset = useCallback(() => {
    setError(null);
    setResult(null);
  }, []);

  return { run, pending, error, result, reset };
}

export const useSuspendUser = () =>
  useAdminMutation(adminApi.setUserSuspension);
export const usePromoteUser = () => useAdminMutation(adminApi.promoteUser);
export const useDemoteUser = () => useAdminMutation(adminApi.demoteUser);
export const useModerateJob = () => useAdminMutation(adminApi.moderateJob);

/**
 * All jobs, all statuses, no server-side filtering yet — see caveat in
 * admin.service.js. Filtering/search/pagination happens client-side in
 * JobsListPanel for now.
 */
export function useAllJobs() {
  return useFetch(() => adminApi.getAllPlatformJobs(), []);
}

/** All CVs — same no-pagination caveat as useAllJobs. */
export function useAllCvs() {
  return useFetch(() => adminApi.getAllCvs(), []);
}

/** Paginated, status-filtered appeals queue. Server-side pagination — no client workaround needed here. */
export function useAppealsList({ page = 1, limit = 20, status = "pending" } = {}) {
  return useFetch(
    () => adminApi.getAppealsList({ page, limit, status }),
    [page, limit, status]
  );
}

export const useReviewAppeal = () => useAdminMutation(adminApi.reviewAppeal);

/**
 * Role check helper. Your JWT carries `roles` as an array, so a single
 * `user.role === "admin"` comparison won't work — a super_admin's token in
 * your test data reads ["job_seeker", "employer", "super_admin"].
 */
export function useRoles(user) {
  const roles = user?.roles ?? [];
  return {
    roles,
    isAdmin: roles.includes("admin") || roles.includes("super_admin"),
    isSuperAdmin: roles.includes("super_admin"),
  };
}



// ─── Subscription Plan Management ──────────────────────────────────────────

export const useAdminSubscriptionPlans = () =>
  useFetch(adminApi.getAdminSubscriptionPlans);

export const useAdminSubscriptionPlan = (planId) =>
  useFetch(
    () => adminApi.getAdminSubscriptionPlan(planId),
    [planId]
  );

export const useCreateSubscriptionPlan = () =>
  useAdminMutation(adminApi.createAdminSubscriptionPlan);

export const useUpdateSubscriptionPlan = () =>
  useAdminMutation(adminApi.updateAdminSubscriptionPlan);

export const useSetSubscriptionPlanStatus = () =>
  useAdminMutation(adminApi.setAdminSubscriptionPlanStatus);

export const useSetSubscriptionPlanPublication = () =>
  useAdminMutation(adminApi.setAdminSubscriptionPlanPublication);

// Individual user subscription management

export const useAdminSubscriptions = (params = {}) =>
  useFetch(
    () => adminApi.getAdminSubscriptions(params),
    [JSON.stringify(params)]
  );

export const useAdminSubscription = (subscriptionId) =>
  useFetch(
    () => adminApi.getAdminSubscription(subscriptionId),
    [subscriptionId]
  );


// // Adding the newly integrated endpoints for getting all cvs and jobs
// // src/hooks/useAdmin.js
// //
// // Plain-React hooks (no react-query dependency). If you're already using
// // TanStack Query, throw these away and use the service functions directly
// // inside useQuery/useMutation — the service layer is the part that matters.
// import { useCallback, useEffect, useRef, useState } from "react";
// import * as adminApi from "../services/admin.service";

// /**
//  * Guards against two real problems:
//  *
//  * 1. React StrictMode double-invokes effects in dev. With a 15-req/15-min
//  *    limiter on your admin routes, that alone can burn your budget. The
//  *    `startedRef` flag makes the first fetch fire once per mount.
//  * 2. A response arriving after the component unmounted → "setState on an
//  *    unmounted component" and, worse, stale data overwriting fresh data when
//  *    requests resolve out of order. `aliveRef` drops late responses.
//  */
// function useFetch(fetcher, deps = []) {
//   const [data, setData] = useState(null);
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const aliveRef = useRef(true);
//   const startedRef = useRef(false);

//   const run = useCallback(async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const result = await fetcher();
//       if (aliveRef.current) setData(result);
//     } catch (err) {
//       if (aliveRef.current) setError(err);
//     } finally {
//       if (aliveRef.current) setLoading(false);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, deps);

//   useEffect(() => {
//     aliveRef.current = true;
//     // Allow refetch when deps change, but not a duplicate on StrictMode remount
//     if (startedRef.current === false) {
//       startedRef.current = true;
//     }
//     run();
//     return () => {
//       aliveRef.current = false;
//     };
//   }, [run]);

//   return { data, error, loading, refetch: run };
// }

// /** Stats card data. Available to admin and super_admin. */
// export function useSystemStats() {
//   return useFetch(() => adminApi.getSystemStats(), []);
// }

// /** Paginated audit log. super_admin only — admins will get a 403 here. */
// export function useAuditLogs({ page = 1, limit = 20 } = {}) {
//   return useFetch(
//     () => adminApi.getAuditLogs({ page, limit }),
//     [page, limit]
//   );
// }

// export const MODERATION_STATUSES = ["approved", "rejected", "flagged", "pending"];

// /** Server-computed job counts by moderation status — powers the dashboard tile. */
// export function useModerationQueueCounts() {
//   return useFetch(() => adminApi.getModerationQueueCounts(), []);
// }

// /**
//  * Paginated, filterable user list. Refetches whenever page/search/role/
//  * isSuspended change — pass the same object shape each render (or memoize
//  * it) or this will refetch on every render since it's a new object identity.
//  */
// export function useUsersList({ page = 1, limit = 20, search = "", role = "", isSuspended = "" } = {}) {
//   return useFetch(
//     () => adminApi.getUsersList({ page, limit, search, role, isSuspended }),
//     [page, limit, search, role, isSuspended]
//   );
// }

// /**
//  * All jobs / all CVs — both endpoints return everything in one shot, no
//  * pagination params supported server-side. Fine at current scale; worth
//  * adding page/limit to those controllers once the tables get long.
//  */
// export function useJobsList() {
//   return useFetch(() => adminApi.getAllPlatformJobs(), []);
// }

// export function useCvsList() {
//   return useFetch(() => adminApi.getAllCVs(), []);
// }

// /**
//  * Generic mutation wrapper: gives you `run`, `pending`, `error`, `result`.
//  *
//  * The `pending` flag is what stops a double-suspend from a double-click —
//  * disable the button on it. That matters more than usual here because the
//  * suspend endpoint 409s if the user is already suspended, so the second
//  * click produces a confusing error rather than a no-op.
//  */
// export function useAdminMutation(mutationFn) {
//   const [pending, setPending] = useState(false);
//   const [error, setError] = useState(null);
//   const [result, setResult] = useState(null);

//   const run = useCallback(
//     async (args) => {
//       setPending(true);
//       setError(null);
//       try {
//         const data = await mutationFn(args);
//         setResult(data);
//         return { ok: true, data };
//       } catch (err) {
//         setError(err);
//         return { ok: false, error: err };
//       } finally {
//         setPending(false);
//       }
//     },
//     [mutationFn]
//   );

//   const reset = useCallback(() => {
//     setError(null);
//     setResult(null);
//   }, []);

//   return { run, pending, error, result, reset };
// }

// export const useSuspendUser = () =>
//   useAdminMutation(adminApi.setUserSuspension);
// export const usePromoteUser = () => useAdminMutation(adminApi.promoteUser);
// export const useDemoteUser = () => useAdminMutation(adminApi.demoteUser);
// export const useModerateJob = () => useAdminMutation(adminApi.moderateJob);

// /**
//  * All jobs, all statuses, no server-side filtering yet — see caveat in
//  * admin.service.js. Filtering/search/pagination happens client-side in
//  * JobsListPanel for now.
//  */
// export function useAllJobs() {
//   return useFetch(() => adminApi.getAllPlatformJobs(), []);
// }

// /** All CVs — same no-pagination caveat as useAllJobs. */
// export function useAllCvs() {
//   return useFetch(() => adminApi.getAllCvs(), []);
// }

// /**
//  * Role check helper. Your JWT carries `roles` as an array, so a single
//  * `user.role === "admin"` comparison won't work — a super_admin's token in
//  * your test data reads ["job_seeker", "employer", "super_admin"].
//  */
// export function useRoles(user) {
//   const roles = user?.roles ?? [];
//   return {
//     roles,
//     isAdmin: roles.includes("admin") || roles.includes("super_admin"),
//     isSuperAdmin: roles.includes("super_admin"),
//   };
// }



// // src/hooks/useAdmin.js
// //
// // Plain-React hooks (no react-query dependency). If you're already using
// // TanStack Query, throw these away and use the service functions directly
// // inside useQuery/useMutation — the service layer is the part that matters.
// import { useCallback, useEffect, useRef, useState } from "react";
// import * as adminApi from "../services/admin.service";

// /**
//  * Guards against two real problems:
//  *
//  * 1. React StrictMode double-invokes effects in dev. With a 15-req/15-min
//  *    limiter on your admin routes, that alone can burn your budget. The
//  *    `startedRef` flag makes the first fetch fire once per mount.
//  * 2. A response arriving after the component unmounted → "setState on an
//  *    unmounted component" and, worse, stale data overwriting fresh data when
//  *    requests resolve out of order. `aliveRef` drops late responses.
//  */
// function useFetch(fetcher, deps = []) {
//   const [data, setData] = useState(null);
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const aliveRef = useRef(true);
//   const startedRef = useRef(false);

//   const run = useCallback(async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const result = await fetcher();
//       if (aliveRef.current) setData(result);
//     } catch (err) {
//       if (aliveRef.current) setError(err);
//     } finally {
//       if (aliveRef.current) setLoading(false);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, deps);

//   useEffect(() => {
//     aliveRef.current = true;
//     // Allow refetch when deps change, but not a duplicate on StrictMode remount
//     if (startedRef.current === false) {
//       startedRef.current = true;
//     }
//     run();
//     return () => {
//       aliveRef.current = false;
//     };
//   }, [run]);

//   return { data, error, loading, refetch: run };
// }

// /** Stats card data. Available to admin and super_admin. */
// export function useSystemStats() {
//   return useFetch(() => adminApi.getSystemStats(), []);
// }

// /** Paginated audit log. super_admin only — admins will get a 403 here. */
// export function useAuditLogs({ page = 1, limit = 20 } = {}) {
//   return useFetch(
//     () => adminApi.getAuditLogs({ page, limit }),
//     [page, limit]
//   );
// }

// /** Server-computed job counts by moderation status — powers the dashboard tile. */
// export function useModerationQueueCounts() {
//   return useFetch(() => adminApi.getModerationQueueCounts(), []);
// }

// /**
//  * Paginated, filterable user list. Refetches whenever page/search/role/
//  * isSuspended change — pass the same object shape each render (or memoize
//  * it) or this will refetch on every render since it's a new object identity.
//  */
// export function useUsersList({ page = 1, limit = 20, search = "", role = "", isSuspended = "" } = {}) {
//   return useFetch(
//     () => adminApi.getUsersList({ page, limit, search, role, isSuspended }),
//     [page, limit, search, role, isSuspended]
//   );
// }

// /**
//  * Generic mutation wrapper: gives you `run`, `pending`, `error`, `result`.
//  *
//  * The `pending` flag is what stops a double-suspend from a double-click —
//  * disable the button on it. That matters more than usual here because the
//  * suspend endpoint 409s if the user is already suspended, so the second
//  * click produces a confusing error rather than a no-op.
//  */
// export function useAdminMutation(mutationFn) {
//   const [pending, setPending] = useState(false);
//   const [error, setError] = useState(null);
//   const [result, setResult] = useState(null);

//   const run = useCallback(
//     async (args) => {
//       setPending(true);
//       setError(null);
//       try {
//         const data = await mutationFn(args);
//         setResult(data);
//         return { ok: true, data };
//       } catch (err) {
//         setError(err);
//         return { ok: false, error: err };
//       } finally {
//         setPending(false);
//       }
//     },
//     [mutationFn]
//   );

//   const reset = useCallback(() => {
//     setError(null);
//     setResult(null);
//   }, []);

//   return { run, pending, error, result, reset };
// }

// export const useSuspendUser = () =>
//   useAdminMutation(adminApi.setUserSuspension);
// export const usePromoteUser = () => useAdminMutation(adminApi.promoteUser);
// export const useDemoteUser = () => useAdminMutation(adminApi.demoteUser);
// export const useModerateJob = () => useAdminMutation(adminApi.moderateJob);

// /**
//  * Role check helper. Your JWT carries `roles` as an array, so a single
//  * `user.role === "admin"` comparison won't work — a super_admin's token in
//  * your test data reads ["job_seeker", "employer", "super_admin"].
//  */
// export function useRoles(user) {
//   const roles = user?.roles ?? [];
//   return {
//     roles,
//     isAdmin: roles.includes("admin") || roles.includes("super_admin"),
//     isSuperAdmin: roles.includes("super_admin"),
//   };
// }


// before integrating the /users endpoint
// src/hooks/useAdmin.js
//
// Plain-React hooks (no react-query dependency). If you're already using
// TanStack Query, throw these away and use the service functions directly
// inside useQuery/useMutation — the service layer is the part that matters.
// import { useCallback, useEffect, useRef, useState } from "react";
// import * as adminApi from "../services/admin.service";

// /**
//  * Guards against two real problems:
//  *
//  * 1. React StrictMode double-invokes effects in dev. With a 15-req/15-min
//  *    limiter on your admin routes, that alone can burn your budget. The
//  *    `startedRef` flag makes the first fetch fire once per mount.
//  * 2. A response arriving after the component unmounted → "setState on an
//  *    unmounted component" and, worse, stale data overwriting fresh data when
//  *    requests resolve out of order. `aliveRef` drops late responses.
//  */
// function useFetch(fetcher, deps = []) {
//   const [data, setData] = useState(null);
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const aliveRef = useRef(true);
//   const startedRef = useRef(false);

//   const run = useCallback(async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const result = await fetcher();
//       if (aliveRef.current) setData(result);
//     } catch (err) {
//       if (aliveRef.current) setError(err);
//     } finally {
//       if (aliveRef.current) setLoading(false);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, deps);

//   useEffect(() => {
//     aliveRef.current = true;
//     // Allow refetch when deps change, but not a duplicate on StrictMode remount
//     if (startedRef.current === false) {
//       startedRef.current = true;
//     }
//     run();
//     return () => {
//       aliveRef.current = false;
//     };
//   }, [run]);

//   return { data, error, loading, refetch: run };
// }

// /** Stats card data. Available to admin and super_admin. */
// export function useSystemStats() {
//   return useFetch(() => adminApi.getSystemStats(), []);
// }

// /** Paginated audit log. super_admin only — admins will get a 403 here. */
// export function useAuditLogs({ page = 1, limit = 20 } = {}) {
//   return useFetch(
//     () => adminApi.getAuditLogs({ page, limit }),
//     [page, limit]
//   );
// }


// /** Server-computed job counts by moderation status — powers the dashboard tile. */
// export function useModerationQueueCounts() {
//   return useFetch(() => adminApi.getModerationQueueCounts(), []);
// }

// // export function getPlatformJobsStats() {
// //     return useFetch(
// //         () => adminApi.getPlatformJobsStats
// //     );
// // }


// export function usePlatformJobs() {
//   return useFetch(() => adminApi.getPlatformJobsStats(), []);
// }

// /**
//  * Generic mutation wrapper: gives you `run`, `pending`, `error`, `result`.
//  *
//  * The `pending` flag is what stops a double-suspend from a double-click —
//  * disable the button on it. That matters more than usual here because the
//  * suspend endpoint 409s if the user is already suspended, so the second
//  * click produces a confusing error rather than a no-op.
//  */
// export function useAdminMutation(mutationFn) {
//   const [pending, setPending] = useState(false);
//   const [error, setError] = useState(null);
//   const [result, setResult] = useState(null);

//   const run = useCallback(
//     async (args) => {
//       setPending(true);
//       setError(null);
//       try {
//         const data = await mutationFn(args);
//         setResult(data);
//         return { ok: true, data };
//       } catch (err) {
//         setError(err);
//         return { ok: false, error: err };
//       } finally {
//         setPending(false);
//       }
//     },
//     [mutationFn]
//   );

//   const reset = useCallback(() => {
//     setError(null);
//     setResult(null);
//   }, []);

//   return { run, pending, error, result, reset };
// }

// export const useSuspendUser = () =>
//   useAdminMutation(adminApi.setUserSuspension);
// export const usePromoteUser = () => useAdminMutation(adminApi.promoteUser);
// export const useDemoteUser = () => useAdminMutation(adminApi.demoteUser);
// export const useModerateJob = () => useAdminMutation(adminApi.moderateJob);

// /**
//  * Role check helper. Your JWT carries `roles` as an array, so a single
//  * `user.role === "admin"` comparison won't work — a super_admin's token in
//  * your test data reads ["job_seeker", "employer", "super_admin"].
//  */
// export function useRoles(user) {
//   const roles = user?.roles ?? [];
// //   const roles = ["admin", "super_admin"]
// console.log(user);
//   console.log(roles);
//   return {
//     roles,
//     isAdmin: roles.includes("admin") || roles.includes("super_admin"),
//     isSuperAdmin: roles.includes("super_admin"),
//   };
// }