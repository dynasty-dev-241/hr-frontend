import { authHeaders } from '../context/AuthContext.jsx';

const BASE_URL = import.meta.env.VITE_BASE_URL;
const ROOT = `${BASE_URL}/admin/employer-verifications`;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(url, options = {}) {
  const res = await fetch(url, { ...options, headers: authHeaders(options.headers) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      res.status === 429
        ? 'Too many requests. Please wait a moment and try again.'
        : data?.message || 'Request failed.';
    throw new ApiError(message, res.status);
  }
  return data;
}

export const listVerifications = ({ status = 'pending', page = 1, limit = 20 }) =>
  request(`${ROOT}?${new URLSearchParams({ status, page, limit })}`);

export const approveVerification = (id) => request(`${ROOT}/${id}/approve`, { method: 'PATCH' });

export const rejectVerification = (id, reason) =>
  request(`${ROOT}/${id}/reject`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });

// Documents are private and need the Authorization header, so an <img src>
// pointing at the API would fail. Fetch as a blob and show an object URL.
export async function fetchDocumentBlobUrl(id, doc) {
  const res = await fetch(`${ROOT}/${id}/documents/${doc}`, { headers: authHeaders() });
  if (!res.ok) throw new ApiError('Could not load this document.', res.status);
  return URL.createObjectURL(await res.blob());
}