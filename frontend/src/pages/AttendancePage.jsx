/**
 * AttendancePage.jsx — School E-Campus Overall Student Attendance Page
 *
 * Module 3: Day-Based Student Attendance Page.
 * Styled after traditional institutional eCampus / school ERP systems.
 *
 * Requirements:
 *   - DAY-BASED overall attendance (1 date = 1 record per student)
 *   - NO period-wise attendance, NO subject-wise attendance, NO semester dropdowns
 *   - School Academic Year selector (2026-2027)
 *   - 4 Compact Summary Blocks (PRESENT DAYS, ABSENT DAYS, LEAVE DAYS, ATTENDANCE %)
 *   - Date Range Summary Bar (Open Date, Close Date, Working Days, Attendance %)
 *   - Monthly Attendance Summary Table
 *   - Status Legend (P: Present, A: Absent, L: Leave, H: Holiday)
 *   - Daily Attendance Table (#, Date, Day, Description, Status)
 *   - Monthly Calendar Grid view toggle
 *   - PostgreSQL data fetched via GET /api/attendance/me/
 */

import { useEffect, useState } from 'react';
import { attendanceApi } from '../services/api';
import Alert from '../components/ui/Alert';

export default function AttendancePage() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('daily'); // 'daily' | 'calendar'
  const [selectedMonth, setSelectedMonth] = useState('ALL');

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await attendanceApi.getAttendance();
      if (res.data && res.data.success) {
        setData(res.data);
      } else {
        setError('Failed to load attendance records.');
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError('Your session has expired. Please log in again.');
      } else if (err.message && !err.response) {
        setError('Unable to connect to server. Please check your network connection.');
      } else {
        setError(err.response?.data?.detail || 'An error occurred while fetching attendance.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // -------------------------------------------------------------------------
  // Loading Skeleton
  // -------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="w-full space-y-5 animate-pulse">
        <div className="h-8 bg-slate-200 rounded-md w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-200 rounded-lg" />
          ))}
        </div>
        <div className="h-16 bg-slate-200 rounded-lg w-full" />
        <div className="h-48 bg-slate-200 rounded-lg w-full" />
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Error State
  // -------------------------------------------------------------------------
  if (error) {
    return (
      <div className="w-full max-w-3xl space-y-4">
        <Alert type="error" message={error} />
        <button
          onClick={fetchAttendance}
          className="px-4 py-2 text-sm font-medium bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  const summary = data.summary || {};
  const dateRange = data.date_range || {};
  const monthlyList = data.monthly_attendance || [];
  const dailyList = data.daily_attendance || [];

  // Filter daily attendance list if a specific month is selected
  const filteredDailyList = selectedMonth === 'ALL'
    ? dailyList
    : dailyList.filter((item) => {
        const itemMonth = new Date(item.date).toLocaleString('default', { month: 'long', year: 'numeric' });
        return itemMonth.toLowerCase() === selectedMonth.toLowerCase();
      });

  // Get status badge styling
  const getStatusBadge = (status) => {
    switch (status) {
      case 'PRESENT':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-green-50 text-green-700 border border-green-200">
            P — Present
          </span>
        );
      case 'ABSENT':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-red-50 text-red-700 border border-red-200">
            A — Absent
          </span>
        );
      case 'LEAVE':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            L — Leave
          </span>
        );
      case 'HOLIDAY':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
            H — Holiday
          </span>
        );
      default:
        return <span className="text-xs text-slate-500">{status}</span>;
    }
  };

  return (
    <div className="w-full space-y-6 text-slate-800">

      {/* ── Page Header ── */}
      <div>
        <h1 className="text-xl font-bold text-slate-800">Attendance</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Student Day-Based Attendance Overview
        </p>
      </div>

      {/* ── SECTION 1: Summary Blocks (4 Compact Cards) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* PRESENT DAYS */}
        <div className="bg-white border border-slate-200 border-t-4 border-t-green-600 rounded-lg shadow-xs p-4 text-center">
          <p className="text-xs font-bold text-green-700 uppercase tracking-wider">
            PRESENT DAYS
          </p>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">
            {summary.present_days ?? 0}
          </p>
        </div>

        {/* ABSENT DAYS */}
        <div className="bg-white border border-slate-200 border-t-4 border-t-red-600 rounded-lg shadow-xs p-4 text-center">
          <p className="text-xs font-bold text-red-700 uppercase tracking-wider">
            ABSENT DAYS
          </p>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">
            {summary.absent_days ?? 0}
          </p>
        </div>

        {/* LEAVE DAYS */}
        <div className="bg-white border border-slate-200 border-t-4 border-t-amber-500 rounded-lg shadow-xs p-4 text-center">
          <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">
            LEAVE DAYS
          </p>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">
            {summary.leave_days ?? 0}
          </p>
        </div>

        {/* ATTENDANCE % */}
        <div className="bg-white border border-slate-200 border-t-4 border-t-blue-600 rounded-lg shadow-xs p-4 text-center">
          <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">
            ATTENDANCE %
          </p>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">
            {summary.attendance_percentage !== undefined && summary.attendance_percentage !== null
              ? `${summary.attendance_percentage}%`
              : '-'}
          </p>
        </div>

      </div>

      {/* ── SECTION 2 & 3: Main Attendance Section with Red Top Border ── */}
      <div className="w-full bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        
        {/* Thin Red Accent Top Border */}
        <div className="h-1 bg-red-600 w-full" />

        <div className="p-5 sm:p-7 space-y-6">

          {/* Academic Year Selector & Date Range Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <label htmlFor="academic-year-select" className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                Academic Year
              </label>
              <select
                id="academic-year-select"
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-blue-600"
                value={data.academic_year || ''}
                onChange={() => {}}
              >
                {data.academic_year && (
                  <option value={data.academic_year}>{data.academic_year}</option>
                )}
              </select>
            </div>

            {/* Date Range Summary Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm text-center sm:text-left bg-slate-50 p-3 border border-slate-200 rounded-lg">
              <div>
                <span className="block text-[11px] font-bold text-slate-500 uppercase">Open Date</span>
                <span className="font-semibold text-slate-800">{dateRange.opening_date || '-'}</span>
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-500 uppercase">Close Date</span>
                <span className="font-semibold text-slate-800">{dateRange.closing_date || '-'}</span>
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-500 uppercase">Working Days</span>
                <span className="font-semibold text-slate-800">{summary.working_days ?? 0}</span>
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-500 uppercase">Attendance (%)</span>
                <span className="font-bold text-blue-700">
                  {summary.attendance_percentage !== undefined && summary.attendance_percentage !== null
                    ? `${summary.attendance_percentage}%`
                    : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* ── SECTION 4: Monthly Attendance Summary Table ── */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800">Monthly Attendance Summary</h3>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-[11px] tracking-wider">
                    <th className="p-2.5 border-r border-slate-200">Month</th>
                    <th className="p-2.5 border-r border-slate-200 text-center">Working Days</th>
                    <th className="p-2.5 border-r border-slate-200 text-center text-green-700">Present</th>
                    <th className="p-2.5 border-r border-slate-200 text-center text-red-700">Absent</th>
                    <th className="p-2.5 border-r border-slate-200 text-center text-amber-700">Leave</th>
                    <th className="p-2.5 text-center text-blue-700">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {monthlyList.length > 0 ? (
                    monthlyList.map((m, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2.5 border-r border-slate-200 font-semibold text-slate-800">
                          {m.month_name}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-center font-medium">
                          {m.working_days}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-center font-bold text-green-700">
                          {m.present}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-center font-bold text-red-700">
                          {m.absent}
                        </td>
                        <td className="p-2.5 border-r border-slate-200 text-center font-bold text-amber-700">
                          {m.leave}
                        </td>
                        <td className="p-2.5 text-center font-bold text-blue-700">
                          {m.attendance_percentage}%
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="p-4 text-center text-slate-500 text-xs">
                        No monthly attendance summary records available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── SECTION 5: Status Legend & View Mode Toggle ── */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
            {/* Status Legend */}
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="text-slate-500 uppercase tracking-wider font-bold">Legend:</span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
                <span className="text-green-700">P: Present</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                <span className="text-red-700">A: Absent</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-amber-700">L: Leave</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span className="text-slate-600">H: Holiday</span>
              </span>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('daily')}
                className={[
                  'px-3 py-1 text-xs font-semibold rounded-md border transition-colors',
                  viewMode === 'daily'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50',
                ].join(' ')}
              >
                Daily List
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={[
                  'px-3 py-1 text-xs font-semibold rounded-md border transition-colors',
                  viewMode === 'calendar'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50',
                ].join(' ')}
              >
                Monthly Calendar
              </button>
            </div>
          </div>

          {/* ── SECTION 6: Daily Attendance Table (List View) ── */}
          {viewMode === 'daily' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Daily Attendance Records</h3>
                
                {/* Month Filter */}
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-2.5 py-1 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700"
                >
                  <option value="ALL">All Months</option>
                  {monthlyList.map((m, idx) => (
                    <option key={idx} value={m.month_name}>{m.month_name}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-xs sm:text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-[11px] tracking-wider">
                      <th className="p-2.5 border-r border-slate-200 w-12 text-center">#</th>
                      <th className="p-2.5 border-r border-slate-200">Date</th>
                      <th className="p-2.5 border-r border-slate-200">Day</th>
                      <th className="p-2.5 border-r border-slate-200">Description</th>
                      <th className="p-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-normal">
                    {filteredDailyList.length > 0 ? (
                      filteredDailyList.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-50">
                          <td className="p-2.5 border-r border-slate-200 text-center font-mono text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="p-2.5 border-r border-slate-200 font-semibold font-mono text-slate-800">
                            {item.formatted_date}
                          </td>
                          <td className="p-2.5 border-r border-slate-200 text-slate-700">
                            {item.day_name}
                          </td>
                          <td className="p-2.5 border-r border-slate-200 text-slate-600">
                            {item.description || '-'}
                          </td>
                          <td className="p-2.5 text-center">
                            {getStatusBadge(item.status)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="p-6 text-center text-slate-500 text-xs">
                          No daily attendance records available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── SECTION 7: Monthly Calendar View ── */}
          {viewMode === 'calendar' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Monthly Attendance Calendar</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {monthlyList.map((month, mIdx) => {
                  const monthRecords = dailyList.filter((d) => {
                    const mName = new Date(d.date).toLocaleString('default', { month: 'long', year: 'numeric' });
                    return mName.toLowerCase() === month.month_name.toLowerCase();
                  });

                  return (
                    <div key={mIdx} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="font-bold text-xs sm:text-sm text-slate-800">{month.month_name}</span>
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 border border-blue-100 rounded-md">
                          {month.attendance_percentage}%
                        </span>
                      </div>

                      {/* Day Header */}
                      <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200 pb-1">
                        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                      </div>

                      {/* Grid Items */}
                      <div className="grid grid-cols-7 gap-1 text-center text-xs">
                        {monthRecords.map((rec) => {
                          const dateNum = new Date(rec.date).getDate();
                          let badgeBg = 'bg-slate-200 text-slate-700';
                          let badgeText = 'P';
                          if (rec.status === 'PRESENT') { badgeBg = 'bg-green-600 text-white'; badgeText = 'P'; }
                          else if (rec.status === 'ABSENT') { badgeBg = 'bg-red-600 text-white'; badgeText = 'A'; }
                          else if (rec.status === 'LEAVE') { badgeBg = 'bg-amber-500 text-white'; badgeText = 'L'; }
                          else if (rec.status === 'HOLIDAY') { badgeBg = 'bg-slate-300 text-slate-700'; badgeText = 'H'; }

                          return (
                            <div key={rec.id} className="p-1 border border-slate-200 rounded bg-white flex flex-col items-center justify-center space-y-0.5">
                              <span className="text-[10px] font-mono text-slate-500">{dateNum}</span>
                              <span className={`w-4 h-4 text-[9px] font-bold rounded flex items-center justify-center ${badgeBg}`}>
                                {badgeText}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
