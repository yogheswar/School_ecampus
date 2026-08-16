/**
 * AuthContext.jsx
 *
 * Global authentication state for the entire React application.
 *
 * Provides:
 *   - user         : Currently authenticated user object (or null)
 *   - isLoading    : True while verifying authentication on app load
 *   - isAuthenticated : Boolean derived from user
 *   - login(admissionNumber, password, remember) : Authenticates and stores tokens
 *   - logout()     : Clears tokens and resets state
 */

import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from '../utils/tokenStorage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);  // true during initial auth check

  // -------------------------------------------------------------------------
  // On mount: check if we have a stored token and fetch the current user
  // -------------------------------------------------------------------------
  useEffect(() => {
    const initializeAuth = async () => {
      const accessToken = getAccessToken();
      if (!accessToken) {
        setIsLoading(false);
        return;
      }
      try {
        const { data } = await authApi.getMe();
        setUser(data.user);
      } catch {
        // Token is invalid or expired — clear everything
        clearTokens();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // -------------------------------------------------------------------------
  // Login
  // -------------------------------------------------------------------------
  const login = useCallback(async (admissionNumber, password, remember = false) => {
    const { data } = await authApi.login(admissionNumber, password);

    if (!data.success) {
      throw new Error(data.detail || 'Login failed.');
    }

    saveTokens(data.access, data.refresh, remember);
    setUser(data.user);

    return data.user;
  }, []);

  // -------------------------------------------------------------------------
  // Logout
  // -------------------------------------------------------------------------
  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // Ignore errors — clear client state regardless
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  // -------------------------------------------------------------------------
  // Context value — memoized to prevent unnecessary re-renders
  // -------------------------------------------------------------------------
  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      logout,
    }),
    [user, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
