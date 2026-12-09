/**
 * api.js — Axios service layer
 *
 * Single Axios instance used by the entire application.
 * Do NOT import axios directly in components — always use this instance.
 *
 * Interceptors:
 *   Request  → attach Authorization: Bearer <access_token>
 *   Response → on 401, try silent refresh then retry; on second 401, logout
 */

import axios from 'axios';
import {
  getAccessToken,
  getRefreshToken,
  updateAccessToken,
  clearTokens,
} from '../utils/tokenStorage';

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------
const api = axios.create({
  baseURL: '/api',          // Vite proxies /api → http://localhost:8000/api
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ---------------------------------------------------------------------------
// Request interceptor — attach access token
// ---------------------------------------------------------------------------
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------------------------------------------------------------------
// Response interceptor — silent token refresh on 401
// ---------------------------------------------------------------------------
let isRefreshing = false;
let pendingQueue = [];  // Requests waiting for a refresh to complete

function processQueue(error, token = null) {
  pendingQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  pendingQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh for 401 errors that haven't been retried yet
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url !== '/auth/refresh/'
    ) {
      if (isRefreshing) {
        // Queue the request until the refresh completes
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        processQueue(new Error('No refresh token'), null);
        isRefreshing = false;
        clearTokens();
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post('/api/auth/refresh/', {
          refresh: refreshToken,
        });

        const newAccessToken = data.access;
        updateAccessToken(newAccessToken);
        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------------------
// Auth API methods
// ---------------------------------------------------------------------------
export const authApi = {
  /**
   * POST /api/auth/login/
   * @param {string} admissionNumber
   * @param {string} password
   */
  login: (admissionNumber, password) =>
    api.post('/auth/login/', {
      admission_number: admissionNumber,
      password,
    }),

  /**
   * GET /api/auth/me/
   * Returns the authenticated user's profile. User is determined server-side.
   */
  getMe: () => api.get('/auth/me/'),

  /**
   * POST /api/auth/logout/
   * @param {string} refreshToken
   */
  logout: (refreshToken) =>
    api.post('/auth/logout/', { refresh: refreshToken }),

  /**
   * POST /api/auth/refresh/
   * @param {string} refreshToken
   */
  refreshToken: (refreshToken) =>
    api.post('/auth/refresh/', { refresh: refreshToken }),

  /**
   * POST /api/auth/change-password/
   * @param {string} currentPassword
   * @param {string} newPassword
   * @param {string} confirmNewPassword
   */
  changePassword: (currentPassword, newPassword, confirmNewPassword) =>
    api.post('/auth/change-password/', {
      current_password: currentPassword,
      new_password: newPassword,
      confirm_new_password: confirmNewPassword,
    }),
};

// ---------------------------------------------------------------------------
// Student API methods (Module 2)
// ---------------------------------------------------------------------------
export const studentApi = {
  /**
   * GET /api/students/me/
   * Returns the complete profile of the currently authenticated student.
   */
  getProfile: () => api.get('/students/me/'),
};

// ---------------------------------------------------------------------------
// Attendance API methods (Module 3)
// ---------------------------------------------------------------------------
export const attendanceApi = {
  /**
   * GET /api/attendance/me/
   * Returns day-based attendance summary, date range, monthly breakdown, and daily list.
   */
  getAttendance: () => api.get('/attendance/me/'),
};

// ---------------------------------------------------------------------------
// Timetable API methods (Module 4)
// ---------------------------------------------------------------------------
export const timetableApi = {
  /**
   * GET /api/timetable/me/
   * Returns today's periods and weekly timetable for the current student's class/section.
   */
  getTimetable: () => api.get('/timetable/me/'),
};

// ---------------------------------------------------------------------------
// Results API methods (Module 5)
// ---------------------------------------------------------------------------
export const resultsApi = {
  /**
   * GET /api/results/me/
   * Returns published academic results for the authenticated student grouped by exam.
   */
  getResults: () => api.get('/results/me/'),
};

// ---------------------------------------------------------------------------
// Announcements API methods (Module 6)
// ---------------------------------------------------------------------------
export const announcementsApi = {
  /**
   * GET /api/announcements/
   * Returns published announcements targeted to the student with search & pagination.
   */
  getAnnouncements: (params) => api.get('/announcements/', { params }),
};

// ---------------------------------------------------------------------------
// Study Materials API methods (Module 7)
// ---------------------------------------------------------------------------
export const materialsApi = {
  /**
   * GET /api/materials/subjects/
   * Returns subjects available for the authenticated student's enrolled class.
   */
  getSubjects: () => api.get('/materials/subjects/'),

  /**
   * GET /api/materials/subjects/:id/
   * Returns materials for a specific subject filtered by category and search.
   */
  getSubjectDetail: (subjectId, params) =>
    api.get(`/materials/subjects/${subjectId}/`, { params }),
};

// ---------------------------------------------------------------------------
// Notifications API methods (Module 8)
// ---------------------------------------------------------------------------
export const notificationsApi = {
  /**
   * GET /api/notifications/
   * Returns paginated notifications targeted to the authenticated student.
   */
  getNotifications: (params) => api.get('/notifications/', { params }),

  /**
   * GET /api/notifications/unread-count/
   * Returns the count of unread notifications for the student.
   */
  getUnreadCount: () => api.get('/notifications/unread-count/'),

  /**
   * PATCH /api/notifications/:id/read/
   * Marks a specific notification as read.
   */
  markAsRead: (id) => api.patch(`/notifications/${id}/read/`),

  /**
   * POST / PATCH /api/notifications/mark-all-read/
   * Marks all unread notifications for the authenticated student as read.
   */
  markAllAsRead: () => api.post('/notifications/mark-all-read/'),
};

// ---------------------------------------------------------------------------
// Dashboard API methods (Module 9)
// ---------------------------------------------------------------------------
export const dashboardApi = {
  /**
   * GET /api/dashboard/
   * Returns unified student dashboard data from PostgreSQL.
   */
  getDashboardData: () => api.get('/dashboard/'),
};

export default api;
