
import { apiFetch } from "../lib/apiClient";

async function request(path, options = {}) {
  const response = await apiFetch(path, options);

  if (!response) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || data.error || "Payment request failed."
    );
    error.code = data.code;
    error.data = data;
    throw error;
  }

  return data;
}

export const getEmployerVerificationPaymentHistory = (params = {}) => {
  const query = new URLSearchParams();

  if (params.page) query.set("page", params.page);
  if (params.limit) query.set("limit", params.limit);

  const suffix = query.toString() ? `?${query.toString()}` : "";

  return request(`/payments/history${suffix}`);
};

// // The api for payments for employer verification alone
// import { apiFetch } from "../lib/apiClient";

// async function request(path, options = {}) {
//   const response = await apiFetch(path, options);

//   if (!response) {
//     throw new Error("Your session has expired. Please sign in again.");
//   }

//   const data = await response.json().catch(() => ({}));

//   if (!response.ok) {
//     const error = new Error(
//       data.message || data.error || "Payment request failed."
//     );
//     error.code = data.code;
//     error.data = data;
//     throw error;
//   }

//   return data;
// }

// export const getEmployerVerificationPaymentHistory = (params = {}) => {
//   const query = new URLSearchParams();

//   if (params.page) query.set("page", params.page);
//   if (params.limit) query.set("limit", params.limit);

//   const suffix = query.toString() ? `?${query.toString()}` : "";

//   return request(`/payments/history${suffix}`);
// };