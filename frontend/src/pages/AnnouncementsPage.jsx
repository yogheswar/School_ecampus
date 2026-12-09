/**
 * AnnouncementsPage.jsx — Student Read-Only Announcements Page
 *
 * Module 6: Student Announcements & School Notices.
 * Redesigned as a compact school ERP announcement board.
 *
 * Features:
 *   - Compact 2–3 column card grid (responsive)
 *   - Title + short description preview + date/time + publisher + target badge
 *   - Click card → modal overlay with full announcement details
 *   - No attachment/download UI
 *   - Search bar (backend-filtered, within authorized set only)
 *   - Pagination
 *   - Loading skeleton, error state, empty state
 *
 * Backend security: All visibility filtering is done server-side.
 * React only renders what the API returns — no class/section logic here.
 */

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { announcementsApi } from '../services/api';
import Alert from '../components/ui/Alert';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Format the backend `published_at` ISO timestamp into two parts:
 *   date → "15-Aug-2026"
 *   time → "09:30 AM"
 */
function formatPublishedAt(isoString) {
  if (!isoString) return { date: 'N/A', time: '' };
  try {
    const d = new Date(isoString);
    const date = d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).replace(/ /g, '-'); // "15-Aug-2026"
    const time = d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }); // "09:30 AM"
    return { date, time };
  } catch {
    return { date: 'N/A', time: '' };
  }
}

/**
 * Truncate description to `maxChars` characters with an ellipsis.
 */
function truncate(text, maxChars = 160) {
  if (!text) return '';
  const clean = text.replace(/\n+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return clean.slice(0, maxChars).trimEnd() + '...';
}

/**
 * Returns the target badge style based on the badge label from the API.
 * target_badge is server-computed — React only styles it.
 */
function TargetBadge({ badge }) {
  const label = badge || 'SCHOOL WIDE';
  let cls = 'bg-blue-50 text-blue-700 border-blue-200'; // school-wide default
  if (label.includes('-')) {
    cls = 'bg-purple-50 text-purple-700 border-purple-200'; // section-specific
  } else if (label !== 'SCHOOL WIDE') {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200'; // class-specific
  }
  return (
    <span
      className={`inline-block text-[9px] font-bold px-1.5 py-0.5 border rounded-md uppercase tracking-wider ${cls}`}
    >
      {label}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Announcement Detail Modal
// ---------------------------------------------------------------------------

function AnnouncementModal({ announcement, onClose }) {
  const { date, time } = formatPublishedAt(announcement.published_at);

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    // Prevent body scroll while modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={announcement.title}
    >
      {/* Modal panel */}
      <div
        className="relative w-full max-w-2xl bg-white border-2 border-slate-300 rounded-lg shadow-2xl
                   flex flex-col max-h-[85vh] overflow-hidden animate-modal-in mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Academic accent bar */}
        <div className="h-1.5 bg-red-600 rounded-t-lg shrink-0" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-5 pb-4 border-b border-slate-200 shrink-0">
          <div className="space-y-1 pr-4">
            <h2 className="text-lg font-bold text-slate-900 leading-snug break-words">
              {announcement.title}
            </h2>
            {announcement.target_badge && (
              <div className="pt-1">
                <TargetBadge badge={announcement.target_badge} />
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-md border border-slate-200 hover:border-slate-300 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
            aria-label="Close announcement"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Meta row — Published info */}
        <div className="px-6 sm:px-8 py-3.5 bg-slate-50/70 border-b border-slate-200 shrink-0">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs sm:text-sm">
            <div>
              <dt className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-0.5">Published</dt>
              <dd className="text-slate-800 font-semibold">
                {date}
                {time && <span className="text-slate-500 font-normal ml-2">{time}</span>}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-0.5">Published By</dt>
              <dd className="text-slate-800 font-semibold break-words">{announcement.published_by || 'School Administration'}</dd>
            </div>
          </dl>
        </div>

        {/* Event Details — only rendered when at least one event field exists */}
        {(announcement.event_date_formatted || announcement.event_time_display || announcement.venue) && (
          <div className="px-6 sm:px-8 py-3.5 border-b border-slate-200 bg-blue-50/30 shrink-0">
            <p className="text-blue-700 font-bold uppercase tracking-wider text-[10px] mb-2.5">
              Event Details
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-xs sm:text-sm">
              {announcement.event_date_formatted && (
                <div>
                  <dt className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-0.5">Event Date</dt>
                  <dd className="text-slate-800 font-semibold">{announcement.event_date_formatted}</dd>
                </div>
              )}
              {announcement.event_time_display && (
                <div>
                  <dt className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-0.5">Time</dt>
                  <dd className="text-slate-800 font-semibold">{announcement.event_time_display}</dd>
                </div>
              )}
              {announcement.venue && (
                <div className="sm:col-span-2">
                  <dt className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-0.5">Venue</dt>
                  <dd className="text-slate-800 font-semibold break-words">{announcement.venue}</dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {/* Full description — scrollable and properly wrapped */}
        <div className="px-6 sm:px-8 py-5 overflow-y-auto flex-1">
          <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">
            Announcement Details
          </p>
          <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap break-words break-all">
            {announcement.description}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 sm:px-8 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 text-xs sm:text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-md shadow-sm hover:shadow transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Compact Announcement Card
// ---------------------------------------------------------------------------

function AnnouncementCard({ announcement, onClick }) {
  const { date, time } = formatPublishedAt(announcement.published_at);
  const preview = truncate(announcement.description, 110);

  return (
    <article
      onClick={onClick}
      className="bg-white border-2 border-slate-200 hover:border-blue-400 rounded-lg cursor-pointer
                 shadow-xs hover:shadow-md
                 transition-all duration-150 flex flex-col overflow-hidden"
      role="button"
      tabIndex={0}
      aria-label={`Open announcement: ${announcement.title}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Red accent line */}
      <div className="h-1 bg-blue-600 w-full shrink-0" />

      <div className="p-5 flex flex-col gap-3 flex-1">
        {/* Badge row */}
        <div className="flex items-center justify-between gap-2">
          <TargetBadge badge={announcement.target_badge} />
          {/* Date + Time */}
          <span className="text-[11px] text-slate-400 font-medium shrink-0">
            {date}
            {time && <span className="ml-1.5">{time}</span>}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 break-words">
          {announcement.title}
        </h3>

        {/* Short preview */}
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-4 flex-1 break-words">
          {preview || <span className="italic text-slate-400">No description.</span>}
        </p>

        {/* Publisher */}
        <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="text-[11px] text-slate-600 font-medium truncate">
            {announcement.published_by || 'School Administration'}
          </span>
          <span className="ml-auto text-[10px] text-blue-600 font-semibold shrink-0">View &rarr;</span>
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Skeleton Card (loading state)
// ---------------------------------------------------------------------------

function SkeletonCard() {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden animate-pulse">
      <div className="h-0.5 bg-slate-200 w-full" />
      <div className="p-5 space-y-3">
        <div className="flex justify-between gap-2">
          <div className="h-4 bg-slate-200 rounded-md w-16" />
          <div className="h-4 bg-slate-200 rounded-md w-24" />
        </div>
        <div className="h-5 bg-slate-200 rounded-md w-4/5" />
        <div className="h-3 bg-slate-200 rounded w-full" />
        <div className="h-3 bg-slate-200 rounded w-full" />
        <div className="h-3 bg-slate-200 rounded w-3/4" />
        <div className="h-3 bg-slate-200 rounded w-2/3" />
        <div className="pt-3 border-t border-slate-100">
          <div className="h-3 bg-slate-200 rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function AnnouncementsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const announcementIdFromUrl = searchParams.get('announcement');

  const [announcements, setAnnouncements] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Selected announcement for modal
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const fetchAnnouncements = useCallback(async (page = 1, search = '') => {
    setIsLoading(true);
    setError(null);
    try {
      const params = { page };
      if (search) params.search = search;
      const res = await announcementsApi.getAnnouncements(params);
      if (res.data && res.data.success) {
        setAnnouncements(res.data.results || []);
        setTotalPages(res.data.total_pages || 1);
        setTotalCount(res.data.count || 0);
      } else {
        setError('Unable to load announcements.');
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError('Your session has expired. Please log in again.');
      } else if (err.message && !err.response) {
        setError('Unable to connect to server. Please check your network connection.');
      } else {
        setError(err.response?.data?.detail || 'Unable to load announcements.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements(currentPage, activeSearch);
  }, [currentPage, activeSearch, fetchAnnouncements]);

  // Deep-link handling: automatically open modal when ?announcement=<id> is present
  useEffect(() => {
    if (announcementIdFromUrl && announcements.length > 0) {
      const match = announcements.find((a) => String(a.id) === String(announcementIdFromUrl));
      if (match) {
        setSelectedAnnouncement(match);
      } else if (!isLoading && !activeSearch) {
        // If not found in current list, display graceful feedback
        setError('The requested announcement is no longer active, has expired, or is not targeted to your class.');
      }
    }
  }, [announcementIdFromUrl, announcements, isLoading, activeSearch]);

  const handleCloseModal = () => {
    setSelectedAnnouncement(null);
    if (searchParams.get('announcement')) {
      setSearchParams({});
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setActiveSearch(searchTerm.trim());
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setActiveSearch('');
    setCurrentPage(1);
  };

  return (
    <div className="w-full space-y-4 text-slate-800">

      {/* Modal — rendered on top of everything */}
      {selectedAnnouncement && (
        <AnnouncementModal
          announcement={selectedAnnouncement}
          onClose={handleCloseModal}
        />
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Page Header                                                        */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Announcements</h1>
          <p className="text-xs text-slate-500 mt-0.5">School Announcements &amp; Notices</p>
        </div>

        {/* Count pill */}
        {!isLoading && !error && (
          <div className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-xs self-start sm:self-auto">
            Showing{' '}
            <span className="font-extrabold text-slate-800">{announcements.length}</span>{' '}
            of{' '}
            <span className="font-extrabold text-slate-800">{totalCount}</span>{' '}
            {totalCount === 1 ? 'announcement' : 'announcements'}
          </div>
        )}
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Search Bar                                                         */}
      {/* ---------------------------------------------------------------- */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
              <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              id="announcement-search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search announcements..."
              className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-md shadow-xs transition-colors"
          >
            Search
          </button>
          {activeSearch && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-md border border-slate-300 transition-colors"
            >
              Clear
            </button>
          )}
        </form>
        {activeSearch && (
          <p className="text-[11px] text-slate-500 mt-1.5">
            Results for: <span className="font-bold text-slate-700">"{activeSearch}"</span>
          </p>
        )}
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Loading — compact skeleton grid                                    */}
      {/* ---------------------------------------------------------------- */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Error State                                                        */}
      {/* ---------------------------------------------------------------- */}
      {!isLoading && error && (
        <div className="space-y-3 max-w-md">
          <Alert type="error" message={error} />
          <button
            onClick={() => fetchAnnouncements(currentPage, activeSearch)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
          >
            Retry
          </button>
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Empty State                                                        */}
      {/* ---------------------------------------------------------------- */}
      {!isLoading && !error && announcements.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center shadow-xs">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <p className="text-sm font-bold text-slate-700">No announcements available.</p>
          <p className="text-xs text-slate-400 mt-1">
            {activeSearch
              ? 'No notices matched your search. Try clearing the filter.'
              : 'There are no active school announcements at this time.'}
          </p>
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Announcement Card Grid                                             */}
      {/* ---------------------------------------------------------------- */}
      {!isLoading && !error && announcements.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {announcements.map((anc) => (
            <AnnouncementCard
              key={anc.id}
              announcement={anc}
              onClick={() => setSelectedAnnouncement(anc)}
            />
          ))}
        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Pagination Controls                                                */}
      {/* ---------------------------------------------------------------- */}
      {!isLoading && !error && totalPages > 1 && (
        <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex items-center justify-between shadow-xs text-xs">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1.5 font-bold rounded-md border transition-colors ${
              currentPage === 1
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            &larr; Previous
          </button>

          <span className="font-semibold text-slate-600">
            Page{' '}
            <span className="font-extrabold text-slate-900">{currentPage}</span>
            {' '}of{' '}
            <span className="font-extrabold text-slate-900">{totalPages}</span>
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className={`px-3 py-1.5 font-bold rounded-md border transition-colors ${
              currentPage === totalPages
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            Next &rarr;
          </button>
        </div>
      )}

    </div>
  );
}
