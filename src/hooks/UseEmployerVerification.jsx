import { useCallback, useEffect, useState } from 'react';
import { authHeaders } from '../context/AuthContext';

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Loads GET /employer-verification/me
// -> { isEmployer, attemptsLeft, verification: { status, rejectionReason, ... } | null }
// export default function useEmployerVerification() {
//   const [state, setState] = useState({
//     loading: true,
//     error: '',
//     isEmployer: false,
//     attemptsLeft: 0,
//     verification: null,
//   });


export default function useEmployerVerification() {
  const [state, setState] = useState({
    loading: true,
    error: '',
    isEmployer: false,
    attemptsLeft: 0,
    feePaid: false,
    feeNgn: 1000,
    verification: null,
  });

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const res = await fetch(`${BASE_URL}/employer-verification/me`, {
        method: 'GET',
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) throw new Error('Your session has expired. Please sign in again.');
      if (!res.ok) throw new Error(data?.message || 'Unable to load your verification status.');
      // setState({
      //   loading: false,
      //   error: '',
      //   isEmployer: Boolean(data.isEmployer),
      //   attemptsLeft: data.attemptsLeft ?? 0,
      //   verification: data.verification || null,
      // });

      setState({
        loading: false,
        error: '',
        isEmployer: Boolean(data.isEmployer),
        attemptsLeft: data.attemptsLeft ?? 0,
        feePaid: Boolean(data.feePaid),
        feeNgn: data.feeNgn ?? 1000,
        verification: data.verification || null,
      });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, refetch: load };
}