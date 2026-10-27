
import { apiFetch } from "../lib/apiClient";

const request = async (path, options = {}) => {
  const res = await apiFetch(path, options);

  if (!res) return; // apiFetch already handled token expiry + redirect

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }

  return data;
};

export const getPlatformJobs = (page = 1, limit = 20) =>
  request(`/jobs/platform?page=${page}&limit=${limit}`);

export const applyToJob = (jobId, cvId) =>
  request("/applications", {
    method: "POST",
    body: JSON.stringify(cvId ? { jobId, cvId } : { jobId }),
  });

// Fetch jobs recommended after a successful application.
export const getRecommendedJobs = (appliedJobId, cvId) => {
  const params = new URLSearchParams({ appliedJobId });

  if (cvId) {
    params.set("cvId", cvId);
  }

  return request(`/applications/recommendations?${params.toString()}`);
};

// Apply to multiple recommended jobs in one request.
export const applyToJobsBatch = (jobIds, cvId) =>
  request("/applications/batch", {
    method: "POST",
    body: JSON.stringify(
      cvId ? { jobIds, cvId } : { jobIds }
    ),
  });

export const withdrawApplication = (applicationId) =>
  request(`/applications/${applicationId}/withdraw`, {
    method: "PATCH",
  });

export const getApplicantsForJob = (jobId) =>
  request(`/applications/job/${jobId}`);

export const markUnderReview = (applicationId) =>
  request(`/applications/${applicationId}/review`, {
    method: "PATCH",
  });

export const shortlistCandidate = (applicationId) =>
  request(`/applications/${applicationId}/shortlist`, {
    method: "PATCH",
  });

export const inviteCandidate = (applicationId) =>
  request(`/applications/${applicationId}/invite`, {
    method: "PATCH",
  });

export const rejectCandidate = (applicationId) =>
  request(`/applications/${applicationId}/reject`, {
    method: "PATCH",
  });

  

// import { apiFetch } from "../lib/apiClient";

// const request = async (path, options = {}) => {
//   const res = await apiFetch(path, options);

//   if (!res) return; // apiFetch already handled token expiry + redirect

//   const data = await res.json().catch(() => ({}));

//   if (!res.ok) {
//     throw new Error(data.message || `Request failed with status ${res.status}`);
//   }

//   return data;
// };

// export const getPlatformJobs = (page = 1, limit = 20) =>
//   request(`/jobs/platform?page=${page}&limit=${limit}`);

// export const applyToJob = (jobId, cvId) =>
//   request("/applications", {
//     method: "POST",
//     body: JSON.stringify(cvId ? { jobId, cvId } : { jobId }),
//   });

//   // For the Batch application feature
// // export const getRecommendations = (page = 1, limit = 10) =>
// //   request(`/applications/recommendations?${page = page}&limit=${limit}`)

// // export const applyToJobsBatch = () =>
// //   request(`/applications/batch`, {
// //     method: "POST",
// //     body: JSON.stringify(cvId ? { jobIds, cvId } : { jobId })
// //   })

// export async function getRecommendedJobs(appliedJobId, cvId) {
//   // GET /api/v1/applications/recommendations
//   // Query parameters: appliedJobId, optional cvId
//   // Return the parsed JSON response body.
// }

// export async function applyToJobsBatch(jobIds, cvId) {
//   // POST /api/v1/applications/batch
//   // Body: { jobIds, cvId } or { jobIds } when cvId is absent.
//   // Return the parsed JSON response body.
// }

// export const withdrawApplication = (applicationId) =>
//   request(`/applications/${applicationId}/withdraw`, { method: "PATCH" });

// export const getApplicantsForJob = (jobId) => request(`/applications/job/${jobId}`);

// export const markUnderReview = (applicationId) =>
//   request(`/applications/${applicationId}/review`, { method: "PATCH" });

// export const shortlistCandidate = (applicationId) =>
//   request(`/applications/${applicationId}/shortlist`, { method: "PATCH" });

// export const inviteCandidate = (applicationId) =>
//   request(`/applications/${applicationId}/invite`, { method: "PATCH" });

// export const rejectCandidate = (applicationId) =>
//   request(`/applications/${applicationId}/reject`, { method: "PATCH" });


// const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'https://hr-backend-0odh.onrender.com/api/v1';
// const getToken = () => localStorage.getItem("authToken");

// const request = async (path, options = {}) => {
//   const token = getToken();
//   const res = await fetch(`${API_BASE_URL}${path}`, {
//     ...options,
//     headers: {
//       "Content-Type": "application/json",
//       ...(token && { Authorization: `Bearer ${token}` }),
//       ...options.headers,
//     },
//   });
//   const data = await res.json().catch(() => ({}));
//   if (!res.ok) {
//     throw new Error(data.message || `Request failed with status ${res.status}`);
//   }
//   return data;
// };

// export const getPlatformJobs = (page = 1, limit = 20) =>
//   request(`/jobs/platform?page=${page}&limit=${limit}`);

// export const applyToJob = (jobId, cvId) =>
//   request("/applications", {
//     method: "POST",
//     body: JSON.stringify(cvId ? { jobId, cvId } : { jobId }),
//   });

// export const withdrawApplication = (applicationId) =>
//   request(`/applications/${applicationId}/withdraw`, { method: "PATCH" });

// export const getApplicantsForJob = (jobId) => request(`/applications/job/${jobId}`);

// export const markUnderReview = (applicationId) =>
//   request(`/applications/${applicationId}/review`, { method: "PATCH" });

// export const shortlistCandidate = (applicationId) =>
//   request(`/applications/${applicationId}/shortlist`, { method: "PATCH" });

// export const inviteCandidate = (applicationId) =>
//   request(`/applications/${applicationId}/invite`, { method: "PATCH" });

// export const rejectCandidate = (applicationId) =>
//   request(`/applications/${applicationId}/reject`, { method: "PATCH" });