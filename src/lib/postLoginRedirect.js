// src/lib/postLoginRedirect.js
// Remembers where the user was heading before being sent to /login.
// sessionStorage survives the Google OAuth round trip (same tab), unlike router state.

const KEY = "postLoginRedirect";
const DEFAULT_PATH = "/dashboard";

// Only allow internal paths. Blocks open-redirects like "//evil.com" or "https://evil.com".
export const safeRedirect = (value, fallback = DEFAULT_PATH) => {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.startsWith("/login")) return fallback;
  return value;
};

export const savePostLoginRedirect = (path) => {
  try {
    sessionStorage.setItem(KEY, safeRedirect(path));
  } catch {
    /* storage unavailable: ignore */
  }
};

export const clearPostLoginRedirect = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};

// Pure read (does not clear), so it is safe to call during render.
// Priority: ?redirect= param, then whatever was saved before an OAuth round trip.
export const getPostLoginRedirect = (paramValue) => {
  if (paramValue) return safeRedirect(paramValue);
  try {
    return safeRedirect(sessionStorage.getItem(KEY));
  } catch {
    return DEFAULT_PATH;
  }
};