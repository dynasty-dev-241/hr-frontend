const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'https://hr-backend-0odh.onrender.com/api/v1';

export const trackJobClick = (source, externalId) => {
  // Fire-and-forget — never block the user's navigation to the external site on this
  fetch(`${API_BASE_URL}/jobs/click`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, externalId }),
  }).catch(() => {}); // silently ignore — this is a nice-to-have
};

export const getJobClickCounts = async (pairs) => {
  // pairs: array of "source:externalId" strings
  if (!pairs.length) return {};
  const res = await fetch(`${API_BASE_URL}/jobs/click-counts?jobs=${encodeURIComponent(pairs.join(','))}`);
  const data = await res.json().catch(() => ({}));
  return data.data ?? {};
};