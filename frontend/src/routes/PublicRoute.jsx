/**
 * PublicRoute.jsx
 *
 * Guards public-only routes (e.g. /login).
 *
 * - While auth is loading: show nothing (avoids flash)
 * - If already authenticated: redirect to /student/profile
 * - If not authenticated: render the child route (<Outlet>)
 */

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/student/profile" replace />;
  }

  return <Outlet />;
}
