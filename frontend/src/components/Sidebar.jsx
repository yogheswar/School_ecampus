/**
 * Sidebar.jsx
 *
 * Dark sidebar navigation for the application shell.
 * Supports:
 *   - Expanded mode (default w-60)
 *   - Collapsed/shrunk mode (w-16 icon-only mode toggled by hamburger button)
 *
 * Props:
 *   isOpen      : boolean — controls mobile drawer visibility
 *   isCollapsed : boolean — controls desktop collapsed width
 *   onClose     : function — called to close mobile drawer
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../context/NotificationContext';
import { schoolBranding } from '../config/schoolBranding';

const NAV_ITEMS = [
  {
    label: 'My Profile',
    to: '/student/profile',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    label: 'Attendance',
    to: '/student/attendance',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    label: 'Timetable',
    to: '/student/timetable',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: 'Results',
    to: '/student/results',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    label: 'Announcements',
    to: '/student/announcements',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    ),
  },
  {
    label: 'Study Materials',
    to: '/student/materials',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    label: 'Notifications',
    to: '/student/notifications',
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
  },
];


// NavItem Helper Component
function NavItem({ item, isCollapsed, onClick, unreadCount = 0 }) {
  const isNotifications = item.to === '/student/notifications';
  const hasUnread = isNotifications && unreadCount > 0;
  const badgeText = unreadCount > 99 ? '99+' : unreadCount;

  return (
    <NavLink
      to={item.to}
      onClick={item.comingSoon ? (e) => e.preventDefault() : onClick}
      title={item.label}
      className={({ isActive }) =>
        [
          'relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150',
          isCollapsed ? 'justify-center px-2' : '',
          isActive && !item.comingSoon
            ? 'bg-blue-700 text-white shadow-xs'
            : item.comingSoon
            ? 'text-slate-600 cursor-not-allowed opacity-60'
            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100',
        ].join(' ')
      }
    >
      <div className="relative flex items-center justify-center shrink-0">
        {item.icon}
        {isCollapsed && hasUnread && (
          <span
            className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-blue-500 rounded-full ring-2 ring-[#0f172a]"
            title={`${badgeText} unread notifications`}
          />
        )}
      </div>

      {!isCollapsed && <span className="truncate">{item.label}</span>}

      {!isCollapsed && hasUnread && (
        <span
          className="ml-auto text-[11px] font-bold text-white bg-blue-600 px-1.5 py-0.5 rounded-full min-w-[20px] text-center shadow-2xs leading-none"
          title={`${badgeText} unread notifications`}
        >
          {badgeText}
        </span>
      )}

      {!isCollapsed && item.comingSoon && (
        <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-slate-600 bg-slate-800 px-1.5 py-0.5 rounded-md">
          Soon
        </span>
      )}
    </NavLink>
  );
}

export default function Sidebar({ isOpen, isCollapsed, onClose }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0f172a] border-r border-slate-800 transition-all duration-200">
      {/* Logo / School Branding */}
      <div className={`flex items-center gap-3 px-4 h-14 border-b border-slate-800 shrink-0 ${isCollapsed ? 'justify-center px-2' : ''}`}>
        {/* School logo — scales cleanly in both collapsed and expanded states */}
        <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center shrink-0 overflow-hidden shadow">
          <img
            src={schoolBranding.logo}
            alt={`${schoolBranding.schoolName} logo`}
            className="w-full h-full object-contain p-0.5"
            loading="eager"
          />
        </div>
        {!isCollapsed && (
          <div>
            <p className="text-white font-bold text-xs leading-tight truncate max-w-[140px]">
              Crescent Castle
            </p>
            <p className="text-slate-500 text-[10px] uppercase tracking-widest font-medium">
              Student Portal
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 sm:px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavItem
            key={item.to}
            item={item}
            isCollapsed={isCollapsed}
            onClick={onClose}
            unreadCount={unreadCount}
          />
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-2 sm:px-3 pb-3 space-y-1 border-t border-slate-800 pt-3">
        {/* Logout */}
        <button
          onClick={handleLogout}
          title="Logout"
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-colors duration-150 ${
            isCollapsed ? 'justify-center px-2' : ''
          }`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>

      {/* User info chip */}
      {user && (
        <div className={`mx-2 sm:mx-3 mb-4 p-2.5 bg-slate-800 rounded-lg border border-slate-700 ${isCollapsed ? 'flex justify-center p-2' : ''}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-blue-700 flex items-center justify-center shrink-0">
              <span className="text-white text-xs font-bold">
                {(user.first_name?.[0] || user.admission_number[0]).toUpperCase()}
              </span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="text-white text-xs font-semibold truncate">{user.full_name}</p>
                <p className="text-slate-500 text-[10px] truncate">{user.admission_number}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-all duration-200 ${isCollapsed ? 'w-16' : 'w-60'}`}>
        {sidebarContent}
      </aside>

      {/* Mobile overlay drawer */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-64 z-50 lg:hidden shadow-2xl">
            {sidebarContent}
          </aside>
        </>
      )}
    </>
  );
}
