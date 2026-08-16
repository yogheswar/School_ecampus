/**
 * DashboardPage.jsx — Student Academic Dashboard (Viewport-Filling Overview Layout)
 *
 * Clean summary and academic overview for the authenticated student.
 * Displays:
 *   1. Welcome / Student Profile Header (Top)
 *   2. Four Equal-Width Quick Overview Cards filling the available screen height:
 *      - ATTENDANCE: Live percentage, Present/Absent day count, View Attendance link
 *      - TODAY'S SCHEDULE: Periods scheduled today / No classes message, View Timetable link
 *      - LATEST RESULT: Grade & percentage, Exam title & status, View Results link
 *      - NOTIFICATIONS: Unread alerts count, View Alerts link
 *
 * 100% Real PostgreSQL & Django REST API Driven (Zero Dummy Data, Classes I-XII Compatible).
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../services/api';
import Alert from '../components/ui/Alert';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await dashboardApi.getDashboardData();
      if (res.data && res.data.success) {
        setData(res.data);
      } else {
        setError('Unable to load dashboard information.');
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError('Your session has expired. Please log in again.');
      } else if (err.message && !err.response) {
        setError('Unable to connect to server. Please check your network connection.');
      } else {
        setError(err.response?.data?.detail || 'Unable to load dashboard data. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Time-of-day greeting generator
  const getGreeting = (name) => {
    const hour = new Date().getHours();
    let timeGreeting = 'Good Morning';
    if (hour >= 12 && hour < 17) {
      timeGreeting = 'Good Afternoon';
    } else if (hour >= 17) {
      timeGreeting = 'Good Evening';
    }
    return `${timeGreeting}, ${name || 'Student'} 👋`;
  };

  // Loading Skeleton State
  if (isLoading) {
    return (
      <div className="w-full h-full min-h-[calc(100vh-6.5rem)] flex flex-col space-y-6 animate-pulse">
        {/* Welcome Header Skeleton */}
        <div className="h-24 bg-white border border-slate-200 rounded-xl p-6 shadow-xs shrink-0" />

        {/* 4 Quick Stat Cards Skeleton (Filling remaining height) */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 min-h-[380px]">
          <div className="h-full bg-white border border-slate-200 rounded-xl shadow-xs" />
          <div className="h-full bg-white border border-slate-200 rounded-xl shadow-xs" />
          <div className="h-full bg-white border border-slate-200 rounded-xl shadow-xs" />
          <div className="h-full bg-white border border-slate-200 rounded-xl shadow-xs" />
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="w-full max-w-2xl space-y-4">
        <Alert type="error" message={error} />
        <button
          onClick={fetchDashboard}
          className="px-4 py-2 text-sm font-semibold bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
        >
          Retry Loading Dashboard
        </button>
      </div>
    );
  }

  const {
    student,
    attendance,
    today_schedule,
    latest_result,
    unread_notification_count = 0,
  } = data || {};

  return (
    <div className="w-full min-h-[calc(100vh-6.5rem)] flex flex-col space-y-6 text-slate-800">
      
      {/* ================================================================ */}
      {/* 1. Welcome / Student Identity Header (Top)                       */}
      {/* ================================================================ */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs relative overflow-hidden shrink-0">
        {/* Blue Top Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {getGreeting(student?.first_name || student?.name)}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Here is your academic overview for today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
            <span className="px-3 py-1.5 bg-blue-50 text-blue-700 font-mono font-bold rounded-lg border border-blue-100 shadow-2xs">
              {student?.admission_number}
            </span>
            <span className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-lg border border-slate-200">
              Class {student?.class_name} • Sec {student?.section}
            </span>
            <span className="px-3 py-1.5 bg-slate-100 text-slate-600 font-semibold rounded-lg border border-slate-200">
              AY {student?.academic_year}
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 2. Four Equal-Width Overview Cards Filling Viewport Height       */}
      {/* ================================================================ */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 min-h-[380px] lg:min-h-[460px] pb-2">
        
        {/* CARD 1: ATTENDANCE */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 shadow-xs flex flex-col justify-between hover:border-slate-300 hover:shadow-sm transition-all h-full">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Attendance
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            </div>
            <div className="mt-6 sm:mt-8">
              <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight block">
                {attendance?.has_data ? `${attendance.percentage}%` : 'N/A'}
              </span>
              <p className="text-sm text-slate-500 mt-3 font-medium">
                {attendance?.has_data
                  ? `${attendance.present_days} Present • ${attendance.absent_days} Absent`
                  : 'No attendance data recorded'}
              </p>
            </div>
          </div>
          <div className="mt-auto pt-6 border-t border-slate-100">
            <Link
              to="/student/attendance"
              className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1.5 transition-colors"
            >
              View Attendance →
            </Link>
          </div>
        </div>

        {/* CARD 2: TODAY'S SCHEDULE */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 shadow-xs flex flex-col justify-between hover:border-slate-300 hover:shadow-sm transition-all h-full">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Today&apos;s Schedule
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            </div>
            <div className="mt-6 sm:mt-8">
              <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight block">
                {today_schedule?.period_count || 0}
              </span>
              <p className="text-sm text-slate-500 mt-3 font-medium">
                {today_schedule?.period_count > 0
                  ? `${today_schedule.period_count} Classes Scheduled Today`
                  : 'No classes scheduled today'}
              </p>
            </div>
          </div>
          <div className="mt-auto pt-6 border-t border-slate-100">
            <Link
              to="/student/timetable"
              className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1.5 transition-colors"
            >
              View Timetable →
            </Link>
          </div>
        </div>

        {/* CARD 3: LATEST RESULT */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 shadow-xs flex flex-col justify-between hover:border-slate-300 hover:shadow-sm transition-all h-full">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Latest Result
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            </div>
            <div className="mt-6 sm:mt-8">
              {latest_result ? (
                <>
                  <span className="text-4xl sm:text-5xl font-extrabold text-blue-700 tracking-tight block">
                    {latest_result.grade ? `Grade ${latest_result.grade}` : `${latest_result.percentage}%`}
                  </span>
                  <p className="text-sm text-slate-500 mt-3 font-medium truncate">
                    {latest_result.exam_title} • {latest_result.overall_result}
                  </p>
                </>
              ) : (
                <>
                  <span className="text-2xl sm:text-3xl font-bold text-slate-400 block">
                    Not Published
                  </span>
                  <p className="text-sm text-slate-400 mt-3 font-medium">
                    No examination results yet
                  </p>
                </>
              )}
            </div>
          </div>
          <div className="mt-auto pt-6 border-t border-slate-100">
            <Link
              to="/student/results"
              className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1.5 transition-colors"
            >
              View Results →
            </Link>
          </div>
        </div>

        {/* CARD 4: NOTIFICATIONS */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 shadow-xs flex flex-col justify-between hover:border-slate-300 hover:shadow-sm transition-all h-full">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Notifications
              </span>
              <span className={`w-2.5 h-2.5 rounded-full ${unread_notification_count > 0 ? 'bg-amber-500' : 'bg-slate-300'}`} />
            </div>
            <div className="mt-6 sm:mt-8">
              <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight block">
                {unread_notification_count}
              </span>
              <p className="text-sm text-slate-500 mt-3 font-medium">
                {unread_notification_count > 0
                  ? `${unread_notification_count} Unread Alert${unread_notification_count > 1 ? 's' : ''}`
                  : 'No unread alerts'}
              </p>
            </div>
          </div>
          <div className="mt-auto pt-6 border-t border-slate-100">
            <Link
              to="/student/notifications"
              className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1.5 transition-colors"
            >
              View Alerts →
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
}
