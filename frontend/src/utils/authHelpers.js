/**
 * authHelpers.js
 *
 * Utility functions for JWT token inspection.
 * Never make security decisions on the frontend based solely on token payload —
 * always trust the backend as the source of truth.
 */

/**
 * Decode a JWT payload without verification.
 * Returns null if the token is malformed.
 */
export function decodeJwtPayload(token) {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    // Base64Url → Base64
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Returns true if the token is expired (based on the `exp` claim).
 * Adds a 10-second buffer to account for clock skew.
 */
export function isTokenExpired(token) {
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.exp) return true;
  const nowInSeconds = Math.floor(Date.now() / 1000);
  return payload.exp < nowInSeconds + 10;
}

/**
 * Format a date string to a human-readable date.
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
