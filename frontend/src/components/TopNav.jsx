/**
 * TopNav.jsx — Top navigation bar for the app shell
 *
 * Left side: Hamburger button (toggles shrinking / expanding the vertical sidebar dashboard)
 * Right side: User avatar + name + logout dropdown
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { notificationsApi } from '../services/api';

export default function TopNav({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  // Fetch unread notification count
  const fetchUnreadCount = useCallback(async () => {
    if (!user) return;
    try {
      const res = await notificationsApi.getUnreadCount();
      if (res.data && typeof res.data.unread_count === 'number') {
        setUnreadCount(res.data.unread_count);
      }
    } catch {
      // Ignore background poll errors
    }
  }, [user]);

  useEffect(() => {
    fetchUnreadCount();

    // Listen for custom notification update event
    const handleUpdate = () => fetchUnreadCount();
    window.addEventListener('notifications-updated', handleUpdate);

    // Periodic poll every 60s
    const timer = setInterval(fetchUnreadCount, 60000);

    return () => {
      window.removeEventListener('notifications-updated', handleUpdate);
      clearInterval(timer);
    };
  }, [fetchUnreadCount]);

  // Refresh unread count on page navigation
  useEffect(() => {
    fetchUnreadCount();
  }, [location.pathname, fetchUnreadCount]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  const initials = user
    ? (user.first_name?.[0] || user.admission_number[0]).toUpperCase()
    : '?';

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 sticky top-0 z-30">
      
      {/* Left side: Hamburger toggle button only */}
      <div className="flex items-center">
        <button
          id="menu-toggle-btn"
          onClick={onMenuToggle}
          className="p-1.5 border border-slate-300 rounded-xs bg-white text-slate-700 hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
          title="Toggle Navigation Dashboard"
          aria-label="Toggle navigation"
        >
          <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Right side: Notifications Bell & User menu */}
      <div className="flex items-center gap-3" ref={dropdownRef}>
        {/* Notification Bell Button */}
        <button
          id="nav-notifications-btn"
          onClick={() => navigate('/student/notifications')}
          className="relative p-2 text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          title="Notifications"
          aria-label="View notifications"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-blue-600 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center shadow-xs animate-in fade-in">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Role badge */}
        {user && (
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-blue-50 text-blue-700 border border-blue-100">
            {user.role}
          </span>
        )}

        {/* User avatar button */}
        <button
          id="user-menu-btn"
          onClick={() => setDropdownOpen((v) => !v)}
          className="flex items-center gap-2 p-1.5 rounded hover:bg-slate-100 transition-colors"
          aria-expanded={dropdownOpen}
          aria-haspopup="true"
        >
          <div className="w-8 h-8 rounded-full bg-blue-700 flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">{initials}</span>
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-slate-700 leading-none">
              {user?.full_name || user?.admission_number}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">{user?.admission_number}</p>
          </div>
          <svg
            className={`hidden md:block w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Dropdown menu */}
        {dropdownOpen && (
          <div className="absolute top-12 right-4 w-52 bg-white rounded border border-slate-200 shadow-lg py-1 z-50">
            <div className="px-3 py-2.5 border-b border-slate-100">
              <p className="text-xs font-semibold text-slate-700">
                {user?.full_name || user?.admission_number}
              </p>
              <p className="text-[10px] text-slate-400">{user?.admission_number}</p>
            </div>

            <button
              onClick={handleLogout}
              id="logout-btn"
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
