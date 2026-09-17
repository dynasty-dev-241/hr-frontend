// src/lib/jwt.js
//
// Minimal JWT payload decoder. No signature verification — the backend
// already verified the signature when it issued the token and again on
// every request via `protect`. This is purely for reading claims
// client-side (roles, email, expiry) to drive UI, never for trusting
// anything security-critical on its own.

/** Decode a JWT's payload. Returns null if the token is missing or malformed. */
export function decodeToken(token) {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    // JWTs use base64url — swap the URL-safe chars back before atob, and
    // pad to a multiple of 4 (atob throws on unpadded input).
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

/** True if the token's `exp` claim is in the past (or the token is unreadable). */
export function isTokenExpired(token) {
  const payload = decodeToken(token);
  if (!payload?.exp) return true;
  return Date.now() >= payload.exp * 1000;
}