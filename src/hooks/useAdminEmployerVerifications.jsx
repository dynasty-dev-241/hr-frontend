import { useCallback, useEffect, useState } from 'react';
import {
  listVerifications,
  approveVerification,
  rejectVerification,
} from '../services/EmployerVerification.admin.service';

// { data: { items, total, page }, loading, error, refetch }
export function useEmployerVerificationList({ status, page, limit = 20 }) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await listVerifications({ status, page, limit });
      setState({ data, loading: false, error: null });
    } catch (error) {
      setState({ data: null, loading: false, error });
    }
  }, [status, page, limit]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, refetch: load };
}

// Mutations return { ok, data, error } like the rest of your admin hooks.
export function useReviewVerification() {
  const [pending, setPending] = useState(false);

  const run = async (fn) => {
    setPending(true);
    try {
      return { ok: true, data: await fn(), error: null };
    } catch (error) {
      return { ok: false, data: null, error };
    } finally {
      setPending(false);
    }
  };

  return {
    pending,
    approve: (id) => run(() => approveVerification(id)),
    reject: (id, reason) => run(() => rejectVerification(id, reason)),
  };
}