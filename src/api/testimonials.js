
import { apiFetch } from "../lib/apiClient";

const request = async (path, options = {}) => {
  const res = await apiFetch(path, options);

  if (!res) return; // apiFetch already handled token expiry + redirect

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      data.message || `Request failed with status ${res.status}`
    );
  }

  return data;
};

// Fetch published testimonials for the public landing page.
export const getPublishedTestimonials = (
  page = 1,
  limit = 6,
  featured
) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (typeof featured === "boolean") {
    params.set("featured", String(featured));
  }

  return request(`/testimonials?${params.toString()}`);
};

// Fetch one published testimonial by ID, if needed elsewhere.
export const getPublishedTestimonialById = (testimonialId) =>
  request(`/testimonials/${testimonialId}`);



/**
 * Fetch all testimonials for the admin dashboard.
 * Supports status filtering, search, and pagination.
 */
export const getAdminTestimonials = ({
  page = 1,
  limit = 10,
  status = "",
  search = "",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status) params.set("status", status);
  if (search.trim()) params.set("search", search.trim());

  return request(`/testimonials/admin?${params.toString()}`);
};

/**
 * Create a testimonial.
 * FormData supports an optional reviewer avatar.
 */
export const createTestimonial = (formData) =>
  request("/testimonials", {
    method: "POST",
    body: formData,
  });

/**
 * Update testimonial fields and optionally replace its avatar.
 */
export const updateTestimonial = (testimonialId, formData) =>
  request(`/testimonials/${testimonialId}`, {
    method: "PATCH",
    body: formData,
  });

/**
 * Change publication status without resubmitting the full form.
 */
export const updateTestimonialStatus = (testimonialId, status) =>
  request(`/testimonials/${testimonialId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

/**
 * Delete a testimonial.
 */
export const deleteTestimonial = (testimonialId) =>
  request(`/testimonials/${testimonialId}`, {
    method: "DELETE",
  });
