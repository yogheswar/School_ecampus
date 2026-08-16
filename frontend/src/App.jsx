/**
 * App.jsx — Root router
 *
 * Route tree:
 *
 * /                     → redirect to /login
 * /login                → LoginPage (public only — redirect if authenticated)
 * /student/*            → Protected routes inside AppLayout
 *     /student/dashboard → StudentDashboardPlaceholder
 *     /student/*         → (future modules plug in here)
 * *                     → redirect to /login (catch-all)
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicRoute } from './routes/PublicRoute';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import StudentProfilePage from './pages/StudentProfilePage';
import AttendancePage from './pages/AttendancePage';
import TimetablePage from './pages/TimetablePage';
import ResultsPage from './pages/ResultsPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import StudyMaterialsPage from './pages/StudyMaterialsPage';
import NotificationsPage from './pages/NotificationsPage';

export default function App() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public routes — redirect to /student/profile if already logged in */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Protected routes — redirect to /login if not authenticated */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/student" element={<Navigate to="/student/profile" replace />} />
          <Route path="/student/dashboard" element={<Navigate to="/student/profile" replace />} />
          <Route path="/student/profile" element={<StudentProfilePage />} />
          <Route path="/student/attendance" element={<AttendancePage />} />
          <Route path="/student/timetable" element={<TimetablePage />} />
          <Route path="/student/results" element={<ResultsPage />} />
          <Route path="/student/announcements" element={<AnnouncementsPage />} />
          <Route path="/student/materials" element={<StudyMaterialsPage />} />
          <Route path="/student/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
