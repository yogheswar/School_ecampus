/**
 * tokenStorage.js
 *
 * Centralised helpers for reading and writing JWT tokens.
 * The storage backend switches between localStorage (Remember Me = true)
 * and sessionStorage (Remember Me = false) based on user preference.
 */

const ACCESS_KEY = 'ecampus_access';
const REFRESH_KEY = 'ecampus_refresh';
const REMEMBER_KEY = 'ecampus_remember';

/** Determine which storage to use based on "Remember Me" preference. */
function getStorage() {
  return localStorage.getItem(REMEMBER_KEY) === 'true'
    ? localStorage
    : sessionStorage;
}

/** Save both tokens. Call after a successful login. */
export function saveTokens(access, refresh, remember = false) {
  // Always persist the remember-me flag in localStorage
  localStorage.setItem(REMEMBER_KEY, String(remember));

  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(ACCESS_KEY, access);
  storage.setItem(REFRESH_KEY, refresh);
}

/** Retrieve the stored access token (or null if not found). */
export function getAccessToken() {
  return (
    localStorage.getItem(ACCESS_KEY) ||
    sessionStorage.getItem(ACCESS_KEY) ||
    null
  );
}

/** Retrieve the stored refresh token (or null if not found). */
export function getRefreshToken() {
  return (
    localStorage.getItem(REFRESH_KEY) ||
    sessionStorage.getItem(REFRESH_KEY) ||
    null
  );
}

/** Update only the access token (used after silent refresh). */
export function updateAccessToken(access) {
  const storage = getStorage();
  storage.setItem(ACCESS_KEY, access);
  // Also clear the other storage to avoid stale tokens
  const other = storage === localStorage ? sessionStorage : localStorage;
  const otherAccess = other.getItem(ACCESS_KEY);
  if (otherAccess) other.removeItem(ACCESS_KEY);
}

/** Clear all tokens from both storages. Call on logout. */
export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(REMEMBER_KEY);
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

/** Returns true if any access token exists in storage. */
export function hasTokens() {
  return !!getAccessToken();
}
