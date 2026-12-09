/**
 * NotificationsPage.jsx — Student Notifications Center
 *
 * Module 8: Student In-App Notifications System
 *
 * Features:
 *   - Personal notification feed for the currently authenticated student
 *   - Visual categorization indicators (Announcements, Study Materials, Results, Attendance, Timetable, General)
 *   - Unread vs Read visual status with distinct blue indicators
 *   - Mark as read on click with direct routing to related module pages
 *   - "Mark all as read" bulk action
 *   - Filter tabs (All, Unread Only, Category Filters)
 *   - Pagination, Skeleton loading, Error handling, and Empty state
 *
 * Backend Security:
 *   - Identity is derived strictly from JWT token (request.user.student_profile).
 *   - Students have read-only access and can only mark their own notifications as read.
 */

import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { notificationsApi } from '../services/api';
import Alert from '../components/ui/Alert';

// ---------------------------------------------------------------------------
// Notification Type Visual Tokens & Icons
// ---------------------------------------------------------------------------
const TYPE_CONFIG = {
  ANNOUNCEMENT: {
    label: 'Announcement',
    badgeCls: 'bg-rose-50 text-rose-700 border-rose-200',
    iconBg: 'bg-rose-100 text-rose-700',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    ),
  },
  STUDY_MATERIAL: {
    label: 'Study Material',
    badgeCls: 'bg-blue-50 text-blue-700 border-blue-200',
    iconBg: 'bg-blue-100 text-blue-700',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  RESULT: {
    label: 'Academic Result',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  ATTENDANCE: {
    label: 'Attendance',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-100 text-amber-800',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  TIMETABLE: {
    label: 'Timetable',
    badgeCls: 'bg-purple-50 text-purple-700 border-purple-200',
    iconBg: 'bg-purple-100 text-purple-700',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  GENERAL: {
    label: 'General Notice',
    badgeCls: 'bg-slate-100 text-slate-700 border-slate-300',
    iconBg: 'bg-slate-100 text-slate-700',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
  },
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1', 10));
  const [totalPages, setTotalPages] = useState(1);
  const [filterUnread, setFilterUnread] = useState(searchParams.get('unread') === 'true');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || 'ALL');

  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState(null);

  // Fetch notifications
  const fetchNotifications = useCallback(async (page = 1, unreadOnly = false, type = 'ALL') => {
    setIsLoading(true);
    setError(null);
    try {
      const params = { page };
      if (unreadOnly) params.unread = 'true';
      if (type && type !== 'ALL') params.type = type;

      const res = await notificationsApi.getNotifications(params);
      if (res.data) {
        // DRF standard paginated response
        const data = res.data.results || res.data;
        const list = data.notifications || data;
        setNotifications(Array.isArray(list) ? list : []);
        setUnreadCount(typeof data.unread_count === 'number' ? data.unread_count : 0);
        setTotalCount(res.data.count || (Array.isArray(list) ? list.length : 0));

        const pageSize = 20;
        setTotalPages(Math.max(1, Math.ceil((res.data.count || (Array.isArray(list) ? list.length : 0)) / pageSize)));
      } else {
        setError('Unable to load notifications.');
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Unable to load notifications. Please try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch on mount or parameter changes
  useEffect(() => {
    fetchNotifications(currentPage, filterUnread, typeFilter);
  }, [currentPage, filterUnread, typeFilter, fetchNotifications]);

  // Sync search params
  const updateFilters = (page, unread, type) => {
    setCurrentPage(page);
    setFilterUnread(unread);
    setTypeFilter(type);

    const newParams = {};
    if (page > 1) newParams.page = page;
    if (unread) newParams.unread = 'true';
    if (type && type !== 'ALL') newParams.type = type;
    setSearchParams(newParams);
  };

  // Handle Mark Single Notification as Read
  const handleNotificationClick = async (notif) => {
    // If unread, mark it as read immediately and re-fetch backend count
    if (!notif.is_read) {
      try {
        await notificationsApi.markAsRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
        );
        const countRes = await notificationsApi.getUnreadCount();
        if (countRes.data && typeof countRes.data.unread_count === 'number') {
          setUnreadCount(countRes.data.unread_count);
        }
        // Notify TopNav to refresh badge
        window.dispatchEvent(new Event('notifications-updated'));
      } catch {
        // Fallback silently if mark as read fails
      }
    }

    // Navigate to related URL if available
    if (notif.related_url) {
      navigate(notif.related_url);
    }
  };

  // Handle Mark All as Read
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || isMarkingAll) return;
    setIsMarkingAll(true);
    try {
      await notificationsApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      const countRes = await notificationsApi.getUnreadCount();
      if (countRes.data && typeof countRes.data.unread_count === 'number') {
        setUnreadCount(countRes.data.unread_count);
      } else {
        setUnreadCount(0);
      }
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to mark all notifications as read.';
      setError(msg);
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <div className="w-full space-y-4 text-slate-800">

      {/* ================================================================ */}
      {/* 1. Header Box Container                                           */}
      {/* ================================================================ */}
      <div className="bg-white border-2 border-slate-200 rounded-lg p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-6 bg-blue-600 rounded" />
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Notifications
              </h1>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 bg-blue-600 text-white text-[11px] font-extrabold rounded-full shadow-2xs">
                  {unreadCount} Unread
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 pl-5">
              Your latest academic alerts, study material updates, results, and school notices.
            </p>
          </div>

          {/* Mark all as read button */}
          <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0 pl-5 sm:pl-0">
            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || isMarkingAll}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-md border transition-all ${
                unreadCount > 0
                  ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-2xs cursor-pointer'
                  : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span>{isMarkingAll ? 'Marking...' : 'Mark all as read'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 2. Filters Bar Container                                          */}
      {/* ================================================================ */}
      <div className="bg-white border-2 border-slate-200 rounded-lg p-2.5 shadow-xs">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5 sm:pb-0">
          {/* All Filter */}
          <button
            onClick={() => updateFilters(1, false, 'ALL')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md shrink-0 transition-all ${
              !filterUnread && typeFilter === 'ALL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-300'
            }`}
          >
            All Updates ({totalCount})
          </button>

          {/* Unread Filter */}
          <button
            onClick={() => updateFilters(1, true, 'ALL')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md shrink-0 transition-all inline-flex items-center gap-1.5 ${
              filterUnread
                ? 'bg-blue-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-700 border border-slate-300'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Unread Only</span>
            {unreadCount > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${filterUnread ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-800'}`}>
                {unreadCount}
              </span>
            )}
          </button>

          {/* Type filters */}
          {Object.entries(TYPE_CONFIG).map(([key, conf]) => {
            const isActive = !filterUnread && typeFilter === key;
            return (
              <button
                key={key}
                onClick={() => updateFilters(1, false, key)}
                className={`px-3 py-1.5 text-xs font-bold rounded-md shrink-0 transition-all inline-flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-300'
                }`}
              >
                <span>{conf.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================ */}
      {/* 3. Notifications Feed                                             */}
      {/* ================================================================ */}

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white border-2 border-slate-200 rounded-lg p-5 space-y-3 animate-pulse shadow-xs">
              <div className="flex items-center justify-between">
                <div className="h-4 bg-slate-200 rounded-md w-24" />
                <div className="h-3 bg-slate-100 rounded-md w-20" />
              </div>
              <div className="h-4 bg-slate-200 rounded-md w-2/3" />
              <div className="h-3 bg-slate-100 rounded-md w-full" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="bg-white border-2 border-slate-200 rounded-lg p-5 shadow-xs space-y-3 max-w-md">
          <Alert type="error" message={error} />
          <button
            onClick={() => fetchNotifications(currentPage, filterUnread, typeFilter)}
            className="px-3.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 shadow-xs"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && notifications.length === 0 && (
        <div className="bg-white border-2 border-slate-200 rounded-lg p-12 text-center shadow-xs">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <p className="text-base font-bold text-slate-900">No notifications yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {filterUnread
              ? "You've read all your notifications! Check back later for new updates."
              : "You're all caught up. New academic and school updates will appear here."}
          </p>
          {filterUnread && (
            <button
              onClick={() => updateFilters(1, false, 'ALL')}
              className="mt-4 px-3.5 py-1.5 text-xs font-bold bg-slate-900 text-white rounded-md hover:bg-slate-800 shadow-2xs transition-colors"
            >
              View All Notifications
            </button>
          )}
        </div>
      )}

      {/* Notifications List */}
      {!isLoading && !error && notifications.length > 0 && (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const conf = TYPE_CONFIG[notif.notification_type] || TYPE_CONFIG.GENERAL;
            const isUnread = !notif.is_read;

            return (
              <article
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`rounded-lg p-4 sm:p-5 transition-all duration-150 cursor-pointer shadow-xs relative overflow-hidden group ${
                  isUnread
                    ? 'bg-blue-50/30 border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50/60'
                    : 'bg-white border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                }`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleNotificationClick(notif);
                  }
                }}
              >
                <div className="flex items-start gap-3.5">
                  {/* Type Icon Badge */}
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 shadow-2xs ${conf.iconBg}`}>
                    {conf.icon}
                  </div>

                  {/* Notification Content */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    {/* Top Row: Type Pill + Unread Indicator + Date */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 border rounded-md uppercase tracking-wider ${conf.badgeCls}`}>
                          {notif.notification_type_display || notif.notification_type}
                        </span>

                        {isUnread && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse" />
                            NEW
                          </span>
                        )}
                      </div>

                      {notif.created_at_formatted && (
                        <span className="text-[11px] text-slate-400 font-medium shrink-0">
                          {notif.created_at_formatted} {notif.time_ago ? `(${notif.time_ago})` : ''}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h2 className={`text-sm sm:text-base break-words leading-snug ${isUnread ? 'font-extrabold text-slate-900' : 'font-bold text-slate-800'}`}>
                      {notif.title}
                    </h2>

                    {/* Message Body */}
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words whitespace-pre-wrap">
                      {notif.message}
                    </p>

                    {/* Related URL Action Bar */}
                    {notif.related_url && (
                      <div className="pt-2 flex items-center justify-end">
                        <span className="text-xs font-bold text-blue-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                          <span>View Details</span>
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ================================================================ */}
      {/* 4. Pagination Controls                                            */}
      {/* ================================================================ */}
      {!isLoading && !error && totalPages > 1 && (
        <div className="bg-white border-2 border-slate-200 rounded-lg p-3.5 shadow-xs flex items-center justify-between">
          <button
            onClick={() => updateFilters(currentPage - 1, filterUnread, typeFilter)}
            disabled={currentPage <= 1}
            className={`px-3 py-1.5 text-xs font-bold rounded-md border transition-colors ${
              currentPage > 1
                ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-2xs cursor-pointer'
                : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            }`}
          >
            &larr; Previous
          </button>

          <span className="text-xs font-semibold text-slate-600">
            Page <strong className="text-slate-900">{currentPage}</strong> of{' '}
            <strong className="text-slate-900">{totalPages}</strong>
          </span>

          <button
            onClick={() => updateFilters(currentPage + 1, filterUnread, typeFilter)}
            disabled={currentPage >= totalPages}
            className={`px-3 py-1.5 text-xs font-bold rounded-md border transition-colors ${
              currentPage < totalPages
                ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-2xs cursor-pointer'
                : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            }`}
          >
            Next &rarr;
          </button>
        </div>
      )}

    </div>
  );
}
