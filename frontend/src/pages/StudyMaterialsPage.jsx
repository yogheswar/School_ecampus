/**
 * StudyMaterialsPage.jsx — Student Study Materials & Academic Resources
 *
 * Module 7: Study Materials System (Global Architecture Classes 1–12)
 *
 * UI Enhancement:
 * - Structured outer container boxes with distinct borders for each section
 * - Clear row and column segregation lines for grid cards and content panels
 * - Clean, professional school ERP appearance with crisp visual boundaries
 * - 100% preserved backend API integration, JWT isolation, class filtering, and Lab Sessions
 */

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { materialsApi } from '../services/api';
import Alert from '../components/ui/Alert';

// ---------------------------------------------------------------------------
// Category Color Tokens & Labels
// ---------------------------------------------------------------------------
const CATEGORY_STYLES = {
  ALL: {
    label: 'All Materials',
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
    activeTab: 'bg-slate-900 text-white shadow-xs',
    inactiveTab: 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-300',
  },
  ANNOUNCEMENTS_ACTIVITIES: {
    label: 'Announcements / Activities',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    activeTab: 'bg-rose-700 text-white shadow-xs',
    inactiveTab: 'bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700 border border-slate-300',
  },
  SYLLABUS: {
    label: 'Syllabus',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    activeTab: 'bg-blue-700 text-white shadow-xs',
    inactiveTab: 'bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-700 border border-slate-300',
  },
  TEXTBOOKS_REFERENCES: {
    label: 'Textbooks & References',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activeTab: 'bg-emerald-700 text-white shadow-xs',
    inactiveTab: 'bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-300',
  },
  PREVIOUS_YEAR_QUESTIONS: {
    label: 'Previous Year Questions',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    activeTab: 'bg-amber-700 text-white shadow-xs',
    inactiveTab: 'bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-800 border border-slate-300',
  },
  QUESTION_BANKS: {
    label: 'Question Banks',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    activeTab: 'bg-indigo-700 text-white shadow-xs',
    inactiveTab: 'bg-white text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-300',
  },
  EXTRAS: {
    label: 'Extras & Formulas',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    activeTab: 'bg-teal-700 text-white shadow-xs',
    inactiveTab: 'bg-white text-slate-600 hover:bg-teal-50 hover:text-teal-700 border border-slate-300',
  },
  LAB_SESSIONS: {
    label: 'Lab Sessions',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    activeTab: 'bg-purple-700 text-white shadow-xs',
    inactiveTab: 'bg-white text-slate-600 hover:bg-purple-50 hover:text-purple-700 border border-slate-300',
  },
};

// ---------------------------------------------------------------------------
// Subject Icon Helper
// ---------------------------------------------------------------------------
function SubjectIcon({ name, icon }) {
  const n = (name || '').toLowerCase();

  if (n.includes('math') || icon === 'calculator') {
    return (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    );
  }
  if (n.includes('sci') || n.includes('phys') || n.includes('chem') || n.includes('bio') || icon === 'science') {
    return (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    );
  }
  if (n.includes('eng') || n.includes('lang') || n.includes('tamil') || n.includes('hindi') || icon === 'book') {
    return (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    );
  }
  if (n.includes('comp') || n.includes('code') || n.includes('tech') || icon === 'code') {
    return (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    );
  }
  if (n.includes('soc') || n.includes('hist') || n.includes('geo') || n.includes('evs') || icon === 'globe') {
    return (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function StudyMaterialsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const subjectIdFromUrl = searchParams.get('subject');
  const categoryFromUrl = searchParams.get('category');

  // Top level state
  const [studentInfo, setStudentInfo] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [subjectSearch, setSubjectSearch] = useState('');
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(true);
  const [subjectsError, setSubjectsError] = useState(null);

  // Subject detail state
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjectIdFromUrl || null);
  const [subjectDetail, setSubjectDetail] = useState(null);
  const [categoriesList, setCategoriesList] = useState([]);
  const [activeCategory, setActiveCategory] = useState(categoryFromUrl || 'ALL');
  const [materialSearch, setMaterialSearch] = useState('');
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState(null);

  // Synchronize URL query parameters with selected subject & category
  useEffect(() => {
    if (subjectIdFromUrl) {
      setSelectedSubjectId(subjectIdFromUrl);
      if (categoryFromUrl) {
        setActiveCategory(categoryFromUrl);
      }
    } else {
      setSelectedSubjectId(null);
      setActiveCategory('ALL');
    }
  }, [subjectIdFromUrl, categoryFromUrl]);

  // Fetch subjects list for current student
  const fetchSubjects = useCallback(async () => {
    setIsLoadingSubjects(true);
    setSubjectsError(null);
    try {
      const res = await materialsApi.getSubjects();
      if (res.data && res.data.success) {
        setSubjects(res.data.subjects || []);
        setStudentInfo(res.data.student || null);
      } else {
        setSubjectsError('Unable to load subjects.');
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to load subjects.';
      setSubjectsError(msg);
    } finally {
      setIsLoadingSubjects(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  // Fetch detailed subject materials when a subject is selected
  const fetchSubjectDetail = useCallback(async (subjectId, category = 'ALL', search = '') => {
    if (!subjectId) return;
    setIsLoadingDetail(true);
    setDetailError(null);
    try {
      const params = {};
      if (category && category !== 'ALL') params.category = category;
      if (search.trim()) params.search = search.trim();

      const res = await materialsApi.getSubjectDetail(subjectId, params);
      if (res.data && res.data.success) {
        setSubjectDetail(res.data.subject || null);
        setCategoriesList(res.data.categories || []);
      } else {
        setDetailError('Unable to load subject materials.');
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to load subject materials.';
      setDetailError(msg);
    } finally {
      setIsLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (selectedSubjectId) {
      fetchSubjectDetail(selectedSubjectId, activeCategory, materialSearch);
    } else {
      setSubjectDetail(null);
      setCategoriesList([]);
      setActiveCategory('ALL');
      setMaterialSearch('');
    }
  }, [selectedSubjectId, activeCategory, materialSearch, fetchSubjectDetail]);

  const handleSelectSubject = (id) => {
    setSelectedSubjectId(id);
    setActiveCategory('ALL');
    setMaterialSearch('');
    setSearchParams({ subject: id });
  };

  const handleBackToSubjects = () => {
    setSelectedSubjectId(null);
    setSearchParams({});
  };

  // Filtered subjects in top view
  const filteredSubjects = subjects.filter((s) => {
    if (!subjectSearch.trim()) return true;
    const query = subjectSearch.toLowerCase();
    return (
      (s.name && s.name.toLowerCase().includes(query)) ||
      (s.code && s.code.toLowerCase().includes(query)) ||
      (s.description && s.description.toLowerCase().includes(query))
    );
  });

  return (
    <div className="w-full space-y-4 text-slate-800">

      {/* ================================================================ */}
      {/* VIEW 1: TOP-LEVEL SUBJECTS GRID                                   */}
      {/* ================================================================ */}
      {!selectedSubjectId && (
        <div className="space-y-4">

          {/* 1. Header Box Container */}
          <div className="bg-white border-2 border-slate-200 rounded-lg p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-6 bg-blue-600 rounded" />
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    Study Materials
                  </h1>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 pl-5">
                  Explore textbooks, syllabus, question banks, activities, and learning resources for your class.
                </p>
              </div>

              {/* Student Class Info Badge */}
              {studentInfo && (
                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 pl-5 sm:pl-0">
                  <span className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-md text-xs font-bold shadow-2xs">
                    Class {studentInfo.class_name}-{studentInfo.section}
                  </span>
                  <span className="px-3 py-1 bg-slate-50 text-slate-600 border border-slate-200 rounded-md text-xs font-medium">
                    {studentInfo.academic_year}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 2. Search Box Container */}
          <div className="bg-white border-2 border-slate-200 rounded-lg p-3 shadow-xs">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search subjects by name or code..."
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                className="w-full pl-10 pr-8 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-md placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
              />
              {subjectSearch && (
                <button
                  onClick={() => setSubjectSearch('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Loading Skeletons */}
          {isLoadingSubjects && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white border-2 border-slate-200 rounded-lg p-5 space-y-3 animate-pulse shadow-xs">
                  <div className="w-10 h-10 bg-slate-100 rounded-md" />
                  <div className="h-4 bg-slate-200 rounded-md w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-6 bg-slate-50 rounded-md mt-2" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!isLoadingSubjects && subjectsError && (
            <div className="bg-white border-2 border-slate-200 rounded-lg p-5 shadow-xs space-y-3 max-w-md">
              <Alert type="error" message={subjectsError} />
              <button
                onClick={fetchSubjects}
                className="px-3.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 shadow-xs"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty State */}
          {!isLoadingSubjects && !subjectsError && filteredSubjects.length === 0 && (
            <div className="bg-white border-2 border-slate-200 rounded-lg p-8 text-center shadow-xs">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <p className="text-sm font-bold text-slate-800">No subjects found</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {subjectSearch ? 'No subjects matched your search term.' : 'There are no subjects configured for your class yet.'}
              </p>
            </div>
          )}

          {/* 3. Subjects Card Grid with Distinct Borders & Segregation */}
          {!isLoadingSubjects && !subjectsError && filteredSubjects.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSubjects.map((sub) => (
                <article
                  key={sub.id}
                  onClick={() => handleSelectSubject(sub.id)}
                  className="bg-white border-2 border-slate-200 hover:border-blue-500 rounded-lg cursor-pointer
                             p-5 shadow-xs hover:shadow-md transition-all duration-150
                             flex flex-col justify-between group relative overflow-hidden"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectSubject(sub.id);
                    }
                  }}
                >
                  <div className="space-y-3">
                    {/* Top Row: Icon + Code */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-blue-700 group-hover:text-white transition-colors">
                        <SubjectIcon name={sub.name} icon={sub.icon} />
                      </div>
                      {sub.code && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-md uppercase">
                          {sub.code}
                        </span>
                      )}
                    </div>

                    {/* Subject Name & Description */}
                    <div>
                      <h2 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                        {sub.name}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {sub.description || 'Access syllabus, textbooks, practice sets, and reference materials.'}
                      </p>
                    </div>

                    {/* Lab Sessions Pill */}
                    {sub.has_lab_sessions && (
                      <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                        Includes Lab Sessions
                      </div>
                    )}
                  </div>

                  {/* Card Footer with Clean Border Divider */}
                  <div className="pt-3.5 mt-3.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      <strong className="text-slate-900 font-bold">{sub.materials_count}</strong> {sub.materials_count === 1 ? 'Material' : 'Materials'}
                    </span>
                    <span className="text-xs font-bold text-blue-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      View Materials &rarr;
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* VIEW 2: SUBJECT DETAIL & CATEGORIZED STUDY MATERIALS              */}
      {/* ================================================================ */}
      {selectedSubjectId && (
        <div className="space-y-4">

          {/* 1. Navigation Back Button & Info Bar Box */}
          <div className="bg-white border-2 border-slate-200 rounded-lg p-3.5 shadow-xs flex items-center justify-between gap-3">
            <button
              onClick={handleBackToSubjects}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-blue-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 px-3.5 py-1.5 rounded-md transition-colors shadow-2xs"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to All Subjects</span>
            </button>

            {studentInfo && (
              <span className="text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1 rounded-md">
                Class {studentInfo.class_name}-{studentInfo.section} &bull; {studentInfo.academic_year}
              </span>
            )}
          </div>

          {/* 2. Subject Header Card Container */}
          {subjectDetail && (
            <div className="bg-white border-2 border-slate-200 rounded-lg p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <SubjectIcon name={subjectDetail.name} icon={subjectDetail.icon} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
                        {subjectDetail.name}
                      </h1>
                      {subjectDetail.code && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-md">
                          {subjectDetail.code}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Class {subjectDetail.class_name} &bull; Academic Year {studentInfo?.academic_year || '2026-2027'}
                    </p>
                  </div>
                </div>
              </div>

              {subjectDetail.description && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {subjectDetail.description}
                </p>
              )}
            </div>
          )}

          {/* 3. Category Navigation Tabs Box Container */}
          <div className="bg-white border-2 border-slate-200 rounded-lg p-2.5 shadow-xs">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5 sm:pb-0">
              {/* All tab */}
              <button
                onClick={() => setActiveCategory('ALL')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md shrink-0 transition-all ${
                  activeCategory === 'ALL'
                    ? CATEGORY_STYLES.ALL.activeTab
                    : CATEGORY_STYLES.ALL.inactiveTab
                }`}
              >
                All Materials
              </button>

              {/* Dynamic categories list */}
              {categoriesList.map((cat) => {
                const conf = CATEGORY_STYLES[cat.code] || CATEGORY_STYLES.ALL;
                const isActive = activeCategory === cat.code;

                return (
                  <button
                    key={cat.code}
                    onClick={() => setActiveCategory(cat.code)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md shrink-0 transition-all inline-flex items-center gap-1.5 ${
                      isActive ? conf.activeTab : conf.inactiveTab
                    }`}
                  >
                    {cat.code === 'LAB_SESSIONS' && (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                    )}
                    <span>{cat.name}</span>
                    {cat.count > 0 && (
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {cat.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Search Box Container */}
          <div className="bg-white border-2 border-slate-200 rounded-lg p-2.5 shadow-xs">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search topics, chapters, question papers, formulas..."
                value={materialSearch}
                onChange={(e) => setMaterialSearch(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-md placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
              />
              {materialSearch && (
                <button
                  onClick={() => setMaterialSearch('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Loading Skeletons */}
          {isLoadingDetail && (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white border-2 border-slate-200 rounded-lg p-5 space-y-2.5 animate-pulse shadow-xs">
                  <div className="flex gap-2">
                    <div className="h-4 bg-slate-200 rounded-md w-24" />
                    <div className="h-4 bg-slate-100 rounded-md w-32" />
                  </div>
                  <div className="h-4 bg-slate-200 rounded-md w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!isLoadingDetail && detailError && (
            <div className="bg-white border-2 border-slate-200 rounded-lg p-5 shadow-xs space-y-3 max-w-md">
              <Alert type="error" message={detailError} />
              <button
                onClick={() => fetchSubjectDetail(selectedSubjectId, activeCategory, materialSearch)}
                className="px-3.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 shadow-xs"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty Materials State */}
          {!isLoadingDetail && !detailError && subjectDetail?.materials?.length === 0 && (
            <div className="bg-white border-2 border-slate-200 rounded-lg p-8 text-center shadow-xs">
              <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-sm font-bold text-slate-800">No resources found</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {materialSearch
                  ? 'No materials matched your search query. Try clearing the search bar.'
                  : 'There are no materials uploaded in this category yet.'}
              </p>
            </div>
          )}

          {/* 5. Material Cards with Clean Segregation & Outer Boxes */}
          {!isLoadingDetail && !detailError && subjectDetail?.materials?.length > 0 && (
            <div className="space-y-3.5">
              {subjectDetail.materials.map((mat) => {
                const conf = CATEGORY_STYLES[mat.category] || CATEGORY_STYLES.ALL;

                return (
                  <article
                    key={mat.id}
                    className="bg-white border-2 border-slate-200 hover:border-slate-300 rounded-lg p-5 shadow-xs transition-all duration-150 space-y-3"
                  >
                    {/* Badge Row (Category, Chapter, Date) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 border rounded-md uppercase tracking-wider ${conf.badge}`}>
                          {mat.category_display || mat.category}
                        </span>

                        {mat.chapter_or_unit && (
                          <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                            {mat.chapter_or_unit}
                          </span>
                        )}
                      </div>

                      {mat.created_at_formatted && (
                        <span className="text-[11px] text-slate-400 font-medium shrink-0">
                          Added: {mat.created_at_formatted}
                        </span>
                      )}
                    </div>

                    {/* Title — clickable if file or link exists */}
                    {mat.file_attachment_url || mat.external_link ? (
                      <a
                        href={mat.file_attachment_url || mat.external_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm sm:text-base font-bold text-slate-900 hover:text-blue-700 break-words leading-snug transition-colors block"
                      >
                        {mat.title}
                      </a>
                    ) : (
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 break-words leading-snug">
                        {mat.title}
                      </h3>
                    )}

                    {/* Description */}
                    {mat.description && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words whitespace-pre-wrap">
                        {mat.description}
                      </p>
                    )}

                    {/* Action Row with Divider */}
                    {(mat.file_attachment_url || mat.external_link) && (
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3">
                        {mat.file_attachment_url && (
                          <a
                            href={mat.file_attachment_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white rounded-md shadow-2xs transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span>View / Download Material</span>
                            {mat.file_extension && (
                              <span className="text-[10px] bg-blue-800/80 text-blue-100 px-1.5 py-0.2 rounded font-medium ml-0.5">
                                {mat.file_extension}
                                {mat.file_size_formatted ? ` • ${mat.file_size_formatted}` : ''}
                              </span>
                            )}
                          </a>
                        )}

                        {mat.external_link && (
                          <a
                            href={mat.external_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white rounded-md shadow-2xs transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            <span>Open Resource</span>
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
