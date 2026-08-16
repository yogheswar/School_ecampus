/**
 * StudentDashboardPlaceholder.jsx
 *
 * Protected placeholder page for Module 1.
 *
 * This page confirms:
 *   1. The student is authenticated (ProtectedRoute enforces this)
 *   2. JWT tokens are valid (AuthContext verified via /api/auth/me/)
 *   3. The application shell (sidebar, topnav) works correctly
 *
 * Dashboard content (stats, widgets, charts) will be implemented in Module 2.
 * DO NOT add fake or placeholder data here.
 */

import { useAuth } from '../hooks/useAuth';

export default function StudentDashboardPlaceholder() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl">
      {/* Welcome banner */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-card p-6 mb-6">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-blue-700 flex items-center justify-center shrink-0">
            <span className="text-white text-lg font-bold">
              {(user?.first_name?.[0] || user?.admission_number?.[0] || 'S').toUpperCase()}
            </span>
          </div>

          {/* Info */}
          <div>
            <h1 className="text-lg font-bold text-slate-800 mb-0.5">
              Welcome back, {user?.first_name || user?.admission_number}!
            </h1>
            <p className="text-sm text-slate-500">
              You are successfully authenticated. Your student dashboard will be available here in the next module.
            </p>

            <div className="flex flex-wrap gap-3 mt-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded px-2.5 py-1">
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                </svg>
                <span className="font-medium">Admission:</span>
                <span>{user?.admission_number}</span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded px-2.5 py-1">
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="font-medium">Role:</span>
                <span>{user?.role}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Module status card */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-5">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 className="text-sm font-semibold text-blue-800 mb-1">
              Module 1 — Authentication & Foundation: Complete
            </h3>
            <p className="text-xs text-blue-700 leading-relaxed">
              The authentication system, application shell, protected routing, and JWT token management are all working correctly. Dashboard content, attendance, results, timetable, and other modules will be implemented in subsequent releases.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
