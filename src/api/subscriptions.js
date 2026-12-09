
import { apiFetch } from "../lib/apiClient";

async function request(path, options = {}) {
  const response = await apiFetch(path, options);

  if (!response) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const data = await response.json().catch(() => ({}));

  // if (!response.ok) {
  //   throw new Error(
  //     data.message || data.error || "Subscription request failed."
  //   );
  // }

  if (!response.ok) {
    const error = new Error(
      data.message || data.error || "Subscription request failed."
    );
    error.code = data.code;
    error.status = response.status;
    error.data = data;   // new: the page reads pendingCheckout from here
    throw error;
  }

  return data;
}

// Public: retrieve published subscription plans.
export const getSubscriptionPlans = () =>
  request("/subscriptions/plans");

// Authenticated: retrieve current subscription.
export const getMySubscription = () =>
  request("/subscriptions/me");

// Authenticated: retrieve transaction history.
// export const getSubscriptionTransactions = () =>
//   request("/subscriptions/transactions");

export const getSubscriptionTransactions = (params = {}) => {
  const query = new URLSearchParams();

  if (params.page) query.set("page", params.page);
  if (params.limit) query.set("limit", params.limit);

  const suffix = query.toString() ? `?${query.toString()}` : "";

  return request(`/subscriptions/transactions${suffix}`);
};

// Initialize subscription checkout.
export const createSubscriptionCheckout = (payload) =>
  request("/subscriptions/checkout", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// Renew an existing subscription.
export const renewSubscription = (payload) =>
  request("/subscriptions/renew", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// Check payment status.
export const getSubscriptionPaymentStatus = (reference) =>
  request(`/subscriptions/${encodeURIComponent(reference)}/status`);

// Cancel subscription.
export const cancelSubscription = (payload = {}) =>
  request("/subscriptions/cancel", {
    method: "POST",
    body: JSON.stringify(payload),
  });
