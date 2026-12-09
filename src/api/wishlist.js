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

export const getWishlist = () => request("/wishlist");

export const saveJob = (jobId) =>
  request("/wishlist", { method: "POST", body: JSON.stringify({ jobId }) });

export const unsaveJob = (jobId) =>
  request(`/wishlist/${jobId}`, { method: "DELETE" });


// const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'https://hr-backend-yrwl.onrender.com/api/v1';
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

// export const saveJob = (jobId) =>
//   request("/wishlist", { method: "POST", body: JSON.stringify({ jobId }) });

// export const unsaveJob = (jobId) =>
//   request(`/wishlist/${jobId}`, { method: "DELETE" });