import { apiFetch } from "../lib/apiClient";

const request = async (path, options = {}) => {
  const res = await apiFetch(path, options);
  if (!res) return;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }

  return data;
};

// Employer Analytics Endpoints
export const getEmployerAnalyticsOverview = (range = "30d") =>
  request(`/employer/analytics/overview?range=${range}`);

export const getJobAnalytics = (jobId, range = "30d") =>
  request(`/employer/analytics/job/${jobId}?range=${range}`);

// Public Job View Tracking (Used on public Job Details page)
export const trackJobView = (jobId, sessionId) =>
  request(`/jobs/view/${jobId}`, {
    method: "POST",
    headers: sessionId ? { "x-session-id": sessionId } : {},
  });