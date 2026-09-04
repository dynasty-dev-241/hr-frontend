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

export const getNotifications = () => request("/notifications/mine");
export const markNotificationRead = (id) =>
  request(`/notifications/${id}/read`, { method: "PATCH" });
export const markAllNotificationsRead = () =>
  request("/notifications/read-all", { method: "PATCH" });