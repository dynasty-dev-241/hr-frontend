import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../lib/apiClient';


// Adapts apiFetch's raw Response into parsed JSON + a thrown Error on failure.
// Lives here, used only by these hooks — apiFetch itself is untouched,
// so every other consumer keeps working exactly as before.
async function fetchJSON(path, options) {
  const res = await apiFetch(path, options);

  // apiFetch returns `undefined` when it redirects on an expired token —
  // guard against that before touching res.json()/res.ok
  if (!res) {
    throw new Error('Session expired — redirecting to login.');
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || `Request failed with status ${res.status}`);
  }

  return data;
}



// GET /auth/me — current user, used to check isSuspended
export function useCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () => fetchJSON('/auth/me'),
  });
}

// GET /appeal/my-status — only meaningful if the user is suspended,
// so `enabled` lets the caller gate the request
export function useAppealStatus(enabled) {
  return useQuery({
    queryKey: ['appealStatus'],
    queryFn: () => fetchJSON('/appeal/my-status'),
    enabled, // won't fire until this is true
    retry: false, // backend 400s if not suspended — don't retry a 400
  });
}

// POST /appeal/new — submit a new appeal
export function useSubmitAppeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason) =>
      fetchJSON('/appeal/new', {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
    onSuccess: () => {
      // refetch appeal status so the UI immediately reflects the new appeal
      queryClient.invalidateQueries({ queryKey: ['appealStatus'] });
    },
  });
}