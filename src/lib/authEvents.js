// src/lib/authEvents.js
export const AUTH_CHANGED = 'auth-changed';
export function notifyAuthChanged() {
  window.dispatchEvent(new Event(AUTH_CHANGED));
}