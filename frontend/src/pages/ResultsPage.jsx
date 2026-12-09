/**
 * ResultsPage.jsx — Student Read-Only Academic Results Page
 *
 * Module 5: Student Academic Performance & Exam Results.
 * Styled after traditional institutional eCampus / school ERP portals.
 *
 * Features:
 *   - Student Information Bar (Name, Admission Number, Class, Section, Academic Year)
 *   - Single Horizontal Exam Navigation Tabs (Unit Test, Quarterly, Half-Yearly, Annual)
 *   - Combined Official Examination Summary Container (Exam Name, Academic Year, Published Date, Final Status, Total Marks, Percentage & Grade)
 *   - Subject-Wise Results Table with Class-Level Practical Visibility Rule:
 *       - Classes 9th to 12th (9-12, IX-XII): Shows Theory & Practical columns
 *       - Classes LKG to 8th (1-8, I-VIII): Hides Practical column completely
 *   - 100% Read-Only, PostgreSQL & Django REST API Driven (GET /api/results/me/)
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { resultsApi } from '../services/api';
import Alert from '../components/ui/Alert';

// Reusable Student Information Header Component
function ResultHeader({ student }) {
  const { full_name, admission_number, class_name, section, academic_year } = student || {};

  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg p-4 sm:p-5 shadow-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div>
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
            Student Name
          </span>
          <span className="font-extrabold text-slate-800 text-sm sm:text-base">
            {full_name || '—'}
          </span>
        </div>
        <div className="pt-3 sm:pt-0 sm:pl-5">
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
            Admission Number
          </span>
          <span className="font-extrabold text-slate-800 text-sm sm:text-base font-mono">
            {admission_number || '—'}
          </span>
        </div>
        <div className="pt-3 lg:pt-0 lg:pl-5">
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
            Class &amp; Section
          </span>
          <span className="font-extrabold text-slate-800 text-sm sm:text-base">
            {class_name ? `Class ${class_name} - Sec ${section || ''}` : '—'}
          </span>
        </div>
        <div className="pt-3 lg:pt-0 lg:pl-5">
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
            Academic Year
          </span>
          <span className="font-extrabold text-slate-800 text-sm sm:text-base">
            {academic_year || '2026-2027'}
          </span>
        </div>
      </div>
    </div>
  );
}

// Reusable Exam Type Navigation Tabs Component
function ExamTabs({ availableExams = [], activeExam, onSelectExam }) {
  const EXAM_LABELS = {
    UNIT_TEST: 'Unit Test',
    QUARTERLY: 'Quarterly',
    HALF_YEARLY: 'Half-Yearly',
    ANNUAL: 'Annual',
  };

  const allExams = ['UNIT_TEST', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL'];

  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg p-3 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        {allExams.map((examCode) => {
          const isActive = activeExam === examCode;
          const isAvailable = availableExams.includes(examCode);

          return (
            <button
              key={examCode}
              type="button"
              onClick={() => onSelectExam(examCode)}
              className={`flex-1 min-w-[120px] py-2 px-3 text-xs sm:text-sm font-bold rounded-md transition-all duration-150 text-center cursor-pointer ${
                isActive
                  ? 'bg-blue-700 text-white shadow-xs'
                  : isAvailable
                  ? 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200/70 border border-slate-200'
              }`}
            >
              {EXAM_LABELS[examCode] || examCode}
              {!isAvailable && (
                <span className={`block text-[10px] font-normal mt-0.5 ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>
                  Not Published
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Combined Single Official Examination Summary Container Component
function OfficialExamSummary({ examData }) {
  if (!examData) return null;

  const { exam_title, academic_year, published_date, summary } = examData;
  const { total_marks_obtained, total_maximum_marks, display_total, percentage, grade, overall_result } =
    summary || {};

  const isPass = overall_result === 'PASS';

  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
      {/* Red Accent Top Border */}
      <div className="h-1 bg-red-600 w-full" />

      <div className="p-5 sm:p-6 space-y-4">
        {/* Header Title */}
        <div className="border-b border-slate-200 pb-2.5">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
            Official Examination Summary
          </h3>
        </div>

        {/* Exam Meta Information Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div>
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
              Exam Name
            </span>
            <span className="font-extrabold text-slate-800">{exam_title || '—'}</span>
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
              Academic Year
            </span>
            <span className="font-extrabold text-slate-800">{academic_year || '2026-2027'}</span>
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
              Published Date
            </span>
            <span className="font-extrabold text-slate-800">{published_date || '—'}</span>
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
              Final Status
            </span>
            <span
              className={`inline-block font-extrabold px-2.5 py-0.5 rounded-md border text-xs uppercase tracking-wider ${
                isPass
                  ? 'bg-green-50 text-green-700 border-green-300'
                  : 'bg-red-50 text-red-700 border-red-300'
              }`}
            >
              {overall_result || 'N/A'} {grade && grade !== '-' ? `(${grade})` : ''}
            </span>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-slate-200" />

        {/* Performance Statistics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
          <div>
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Total Marks
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {display_total || (total_marks_obtained != null && total_maximum_marks != null ? `${total_marks_obtained} / ${total_maximum_marks}` : '—')}
              </span>
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Percentage &amp; Grade
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-extrabold text-blue-700">
                {percentage != null ? `${percentage}%` : '—'}
              </span>
              {grade && grade !== '-' && (
                <span className="text-xs font-bold px-2.5 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-md">
                  Grade {grade}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Reusable Subject-Wise Result Table Component
function ResultTable({ subjects, showPracticalColumn }) {
  if (!subjects || subjects.length === 0) return null;

  // Determine if any subject in current list has practicals
  const hasAnyPractical = showPracticalColumn && subjects.some((s) => s.has_practical);

  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
      {/* Red Accent Line */}
      <div className="h-1 bg-red-600 w-full" />

      <div className="p-5 space-y-3">
        <div className="border-b border-slate-200 pb-2">
          <h3 className="text-sm font-bold text-slate-800">Subject-Wise Result Detail</h3>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-[11px] tracking-wider">
                <th className="p-3 border-r border-slate-200">Subject</th>
                
                {/* Conditionally render Theory & Practical headers based on class/practical eligibility */}
                {hasAnyPractical ? (
                  <>
                    <th className="p-3 border-r border-slate-200 text-center">Theory</th>
                    <th className="p-3 border-r border-slate-200 text-center">Practical</th>
                  </>
                ) : (
                  <th className="p-3 border-r border-slate-200 text-center">Marks Obtained</th>
                )}

                <th className="p-3 border-r border-slate-200 text-center">Total</th>
                <th className="p-3 border-r border-slate-200 text-center">Percentage</th>
                <th className="p-3 border-r border-slate-200 text-center">Grade</th>
                <th className="p-3 border-r border-slate-200 text-center">Result</th>
                <th className="p-3 text-center">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {subjects.map((s, idx) => {
                const isItemPass = (s.result || s.status) === 'PASS';
                return (
                  <tr key={s.id || idx} className="hover:bg-slate-50/80 transition-colors">
                    {/* Subject Name */}
                    <td className="p-3 font-bold text-slate-800 border-r border-slate-200">
                      {s.subject}
                    </td>

                    {/* Theory / Practical Split Columns or Single Marks Obtained */}
                    {hasAnyPractical ? (
                      <>
                        <td className="p-3 text-center border-r border-slate-200 text-slate-700">
                          {s.theory?.display || (s.theory?.marks != null && s.theory?.max_marks != null
                            ? `${s.theory.marks} / ${s.theory.max_marks}`
                            : s.marks_obtained != null && s.maximum_marks != null
                            ? `${s.marks_obtained} / ${s.maximum_marks}`
                            : '—')}
                        </td>
                        <td className="p-3 text-center border-r border-slate-200 text-slate-700">
                          {s.has_practical && (s.practical?.display || (s.practical?.marks != null && s.practical?.max_marks != null ? `${s.practical.marks} / ${s.practical.max_marks}` : null))
                            ? (s.practical?.display || `${s.practical.marks} / ${s.practical.max_marks}`)
                            : <span className="text-slate-400 italic text-xs">N/A</span>}
                        </td>
                      </>
                    ) : (
                      <td className="p-3 text-center border-r border-slate-200 text-slate-700">
                        {s.theory?.display || (s.marks_obtained != null && s.maximum_marks != null
                          ? `${s.marks_obtained} / ${s.maximum_marks}`
                          : s.marks_obtained != null
                          ? `${s.marks_obtained}`
                          : '—')}
                      </td>
                    )}

                    {/* Total Obtained / Total Max */}
                    <td className="p-3 text-center font-bold text-slate-900 border-r border-slate-200">
                      {s.display_total || s.total?.display || (s.marks_obtained != null && s.maximum_marks != null
                        ? `${s.marks_obtained} / ${s.maximum_marks}`
                        : '—')}
                    </td>

                    {/* Percentage */}
                    <td className="p-3 text-center font-semibold text-slate-800 border-r border-slate-200">
                      {s.percentage != null ? `${s.percentage}%` : '—'}
                    </td>

                    {/* Grade */}
                    <td className="p-3 text-center border-r border-slate-200">
                      <span className="font-extrabold text-blue-800 px-2 py-0.5 bg-blue-50 border border-blue-100 rounded-md text-xs">
                        {s.grade || '—'}
                      </span>
                    </td>

                    {/* Result (PASS / FAIL) */}
                    <td className="p-3 text-center border-r border-slate-200">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md border uppercase tracking-wider ${
                          isItemPass
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}
                      >
                        {s.result || s.status || '—'}
                      </span>
                    </td>

                    {/* Remarks */}
                    <td className="p-3 text-center text-xs text-slate-500 italic">
                      {s.remarks || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const [searchParams] = useSearchParams();
  const examFromUrl = searchParams.get('exam');

  const [resultsPayload, setResultsPayload] = useState(null);
  const [activeExam, setActiveExam] = useState(examFromUrl || 'UNIT_TEST');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await resultsApi.getResults();
      if (res.data && res.data.success) {
        setResultsPayload(res.data);
        const avail = res.data.available_exam_types || [];
        if (examFromUrl && avail.includes(examFromUrl)) {
          setActiveExam(examFromUrl);
        } else if (avail.length > 0 && !avail.includes('UNIT_TEST')) {
          setActiveExam(avail[0]);
        }
      } else {
        setError('Unable to load academic results.');
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError('Your session has expired. Please log in again.');
      } else if (err.message && !err.response) {
        setError('Unable to connect to server. Please check your network connection.');
      } else {
        setError(err.response?.data?.detail || 'Unable to load academic results.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Loading Skeleton State
  if (isLoading) {
    return (
      <div className="w-full space-y-5 animate-pulse">
        <div className="h-8 bg-slate-200 rounded-md w-48" />
        <div className="h-20 bg-slate-200 rounded-lg w-full" />
        <div className="h-12 bg-slate-200 rounded-lg w-full" />
        <div className="h-44 bg-slate-200 rounded-lg w-full" />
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
          onClick={fetchResults}
          className="px-4 py-2 text-sm font-medium bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const { student, show_practical_column = false, available_exam_types = [], results_by_exam = {} } =
    resultsPayload || {};
  const currentExamData = results_by_exam[activeExam];

  return (
    <div className="w-full space-y-6 text-slate-800">
      
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-800">Results</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Student Academic Performance &amp; Examination Marks
        </p>
      </div>

      {/* Student Info Bar */}
      <ResultHeader student={student} />

      {/* Exam Type Navigation Filter */}
      <ExamTabs
        availableExams={available_exam_types}
        activeExam={activeExam}
        onSelectExam={(examCode) => setActiveExam(examCode)}
      />

      {currentExamData ? (
        <>
          {/* Combined Single Official Examination Summary Container */}
          <OfficialExamSummary examData={currentExamData} />

          {/* Subject-Wise Results Table */}
          <ResultTable
            subjects={currentExamData.subjects}
            showPracticalColumn={show_practical_column}
          />
        </>
      ) : (
        /* Empty State */
        <div className="w-full bg-white border border-slate-200 rounded-lg p-10 text-center shadow-xs">
          <p className="text-base font-bold text-slate-700">
            Result Not Published
          </p>
          <p className="text-xs text-slate-400 mt-1.5">
            Results for this examination have not been published by school authorities yet.
          </p>
        </div>
      )}

    </div>
  );
}
