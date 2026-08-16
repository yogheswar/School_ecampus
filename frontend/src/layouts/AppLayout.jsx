/**
 * AppLayout.jsx — Main application shell
 *
 * Layout structure:
 *   [Sidebar (Collapsible)] [TopNav + <Outlet>]
 *
 * Sidebar is sticky on desktop, drawer on mobile.
 * TopNav includes a hamburger toggle to collapse/shrink desktop sidebar.
 */

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopNav from '../components/TopNav';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8fafc]">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top navigation bar */}
        <TopNav
          onMenuToggle={() => {
            if (window.innerWidth >= 1024) {
              setSidebarCollapsed((v) => !v);
            } else {
              setSidebarOpen((v) => !v);
            }
          }}
        />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
