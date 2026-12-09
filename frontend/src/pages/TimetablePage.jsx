/**
 * TimetablePage.jsx — Student Weekly & Daily Timetable Page
 *
 * Module 4: Student Read-Only Timetable Page.
 * Styled after traditional institutional eCampus / school ERP systems.
 *
 * Features:
 *   - Academic Year, Class, and Section Header
 *   - TODAY'S TIMETABLE: Auto-detects today's day/date and highlights today's periods
 *   - WEEKLY TIMETABLE: Complete Monday-Saturday academic ERP matrix table
 *   - Fully read-only with no edit/add/delete buttons
 *   - PostgreSQL data fetched via GET /api/timetable/me/
 */

import { useEffect, useState } from 'react';
import { timetableApi } from '../services/api';
import Alert from '../components/ui/Alert';

// Reusable Timetable Header Component
function TimetableHeader({ academicYear, className, section }) {
  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg p-4 sm:p-5 shadow-xs">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div>
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Academic Year</span>
          <span className="font-extrabold text-slate-800 text-sm sm:text-base">{academicYear || '2026-2027'}</span>
        </div>
        <div className="pt-3 sm:pt-0 sm:pl-6">
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Class</span>
          <span className="font-extrabold text-slate-800 text-sm sm:text-base">{className || '-'}</span>
        </div>
        <div className="pt-3 sm:pt-0 sm:pl-6">
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Section</span>
          <span className="font-extrabold text-slate-800 text-sm sm:text-base">{section || '-'}</span>
        </div>
      </div>
    </div>
  );
}

// Reusable Today's Timetable Component
function TodayTimetable({ todayData }) {
  const { day_name, formatted_date, periods = [] } = todayData || {};

  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
      {/* Red Accent Top Line */}
      <div className="h-1 bg-red-600 w-full" />

      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-800">Today's Timetable</h2>
            <p className="text-xs font-semibold text-blue-700 mt-0.5">
              Today — {formatted_date || day_name || 'School Day'}
            </p>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-md">
            {periods.length} Periods Scheduled Today
          </span>
        </div>

        {periods.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-[11px] tracking-wider">
                  <th className="p-2.5 border-r border-slate-200 w-16 text-center">Period</th>
                  <th className="p-2.5 border-r border-slate-200">Time</th>
                  <th className="p-2.5 border-r border-slate-200">Subject</th>
                  <th className="p-2.5 border-r border-slate-200">Teacher</th>
                  <th className="p-2.5 text-center">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {periods.map((p) => (
                  <tr key={p.id || p.period_number} className="hover:bg-slate-50">
                    <td className="p-2.5 border-r border-slate-200 text-center font-bold text-blue-700">
                      {p.period_number}
                    </td>
                    <td className="p-2.5 border-r border-slate-200 font-mono text-slate-700 font-medium">
                      {p.time_slot || `${p.start_time} - ${p.end_time}`}
                    </td>
                    <td className="p-2.5 border-r border-slate-200 font-bold text-slate-900">
                      {p.subject}
                    </td>
                    <td className="p-2.5 border-r border-slate-200 text-slate-700">
                      {p.teacher}
                    </td>
                    <td className="p-2.5 text-center font-medium text-slate-800">
                      <span className="inline-block bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-xs border border-slate-200">
                        {p.room_number}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-xs sm:text-sm font-medium">No timetable available for today.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Reusable Weekly Timetable Grid Component
function WeeklyTimetable({ weeklyData }) {
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  
  // Find max period number across all days
  let maxPeriod = 6;
  days.forEach((d) => {
    const list = weeklyData?.[d] || [];
    list.forEach((item) => {
      if (item.period_number > maxPeriod) maxPeriod = item.period_number;
    });
  });

  const periodNumbers = Array.from({ length: maxPeriod }, (_, i) => i + 1);

  // Helper to find entry for a specific day and period
  const getEntry = (day, pNum) => {
    const list = weeklyData?.[day] || [];
    return list.find((item) => item.period_number === pNum);
  };

  const hasAnyEntry = days.some((d) => (weeklyData?.[d] || []).length > 0);

  if (!hasAnyEntry) {
    return (
      <div className="w-full bg-white border border-slate-200 rounded-lg shadow-xs p-6 text-center">
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          No timetable has been published yet.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg shadow-xs p-5 space-y-4">
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-bold text-slate-800">Weekly Timetable</h2>
        <p className="text-xs text-slate-500 mt-0.5">Monday to Saturday Class Schedule Matrix</p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-[11px] tracking-wider">
              <th className="p-2.5 border-r border-slate-200 w-16 text-center">Period</th>
              <th className="p-2.5 border-r border-slate-200 w-24">Time</th>
              {days.map((d) => (
                <th key={d} className="p-2.5 border-r border-slate-200 min-w-[140px] text-center">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {periodNumbers.map((pNum) => {
              // Find sample time slot for this period number
              let sampleSlot = '';
              for (const d of days) {
                const entry = getEntry(d, pNum);
                if (entry) {
                  sampleSlot = entry.time_slot || `${entry.start_time} - ${entry.end_time}`;
                  break;
                }
              }

              return (
                <tr key={pNum} className="hover:bg-slate-50">
                  <td className="p-2.5 border-r border-slate-200 text-center font-bold text-blue-700">
                    Period {pNum}
                  </td>
                  <td className="p-2.5 border-r border-slate-200 font-mono text-[11px] text-slate-600 font-medium">
                    {sampleSlot || '-'}
                  </td>
                  {days.map((day) => {
                    const entry = getEntry(day, pNum);
                    return (
                      <td key={day} className="p-2.5 border-r border-slate-200 align-top">
                        {entry ? (
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-900 text-xs">{entry.subject}</p>
                            <p className="text-[11px] text-slate-600">{entry.teacher}</p>
                            <p className="text-[10px] text-slate-500 font-mono">
                              Rm: {entry.room_number}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-300 font-mono text-center block">-</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function TimetablePage() {
  const [timetableData, setTimetableData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await timetableApi.getTimetable();
      if (res.data && res.data.success) {
        setTimetableData(res.data);
      } else {
        setError('Unable to load timetable.');
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError('Your session has expired. Please log in again.');
      } else if (err.message && !err.response) {
        setError('Unable to connect to server. Please check your network connection.');
      } else {
        setError(err.response?.data?.detail || 'Unable to load timetable.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="w-full space-y-5 animate-pulse">
        <div className="h-8 bg-slate-200 rounded-md w-48" />
        <div className="h-16 bg-slate-200 rounded-lg w-full" />
        <div className="h-48 bg-slate-200 rounded-lg w-full" />
        <div className="h-64 bg-slate-200 rounded-lg w-full" />
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="w-full max-w-3xl space-y-4">
        <Alert type="error" message={error} />
        <button
          onClick={fetchTimetable}
          className="px-4 py-2 text-sm font-medium bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!timetableData) return null;

  return (
    <div className="w-full space-y-6 text-slate-800">
      
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-800">Timetable</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Student Weekly &amp; Daily Timetable
        </p>
      </div>

      {/* Class Metadata Bar */}
      <TimetableHeader
        academicYear={timetableData.academic_year}
        className={timetableData.class_name}
        section={timetableData.section}
      />

      {/* TODAY'S TIMETABLE */}
      <TodayTimetable todayData={timetableData.today} />

      {/* WEEKLY TIMETABLE */}
      <WeeklyTimetable weeklyData={timetableData.weekly_timetable} />

    </div>
  );
}
