/**
 * StudentProfilePage.jsx — Comprehensive School E-Campus ERP Student Profile Page
 *
 * Module 2: Read-Only Student Profile Page.
 * Styled after traditional institutional eCampus / school ERP systems.
 *
 * Features:
 *   - Full-width information container (w-full) with red top border line accent
 *   - SINGLE Profile Navigation Bar with exactly 4 tabs:
 *       1. Personal Details
 *       2. Communication Details
 *       3. Other Details
 *       4. Family Details
 *   - Comprehensive 3-column academic information layout (Desktop 3-col, Tablet 2-col, Mobile 1-col)
 *   - Real data from PostgreSQL via GET /api/students/me/
 *   - Unfilled/null fields display "-"
 *   - Strictly Read-Only with [ READ ONLY ] indicator badge
 */

import { useEffect, useState } from 'react';
import { studentApi } from '../services/api';
import Alert from '../components/ui/Alert';

// Single Tab Definitions
const TABS = [
  { id: 'personal', label: 'Personal Details' },
  { id: 'communication', label: 'Communication Details' },
  { id: 'other', label: 'Other Details' },
  { id: 'family', label: 'Family Details' },
];

// Reusable Key-Value Profile Field Component
function ProfileField({ label, value, className = '' }) {
  return (
    <div className={className}>
      <p className="font-bold text-slate-800 text-xs sm:text-sm mb-0.5">{label}</p>
      <p className="text-slate-600 font-normal text-xs sm:text-sm break-words">
        {value !== null && value !== undefined && value !== '' ? value : '-'}
      </p>
    </div>
  );
}

// Reusable Profile Section Container Component
function ProfileSection({ title, children }) {
  return (
    <div className="space-y-5">
      <h3 className="text-base font-bold text-slate-800 border-b border-slate-200 pb-2">
        {title}
      </h3>
      {children}
    </div>
  );
}

// Reusable Passport Photo Component
function ProfilePhoto({ photoUrl, fullName, admissionNumber }) {
  const initials = fullName || admissionNumber
    ? `${fullName?.[0] || ''}${fullName?.split(' ')?.[1]?.[0] || ''}`.toUpperCase()
    : (admissionNumber?.[0] || 'S').toUpperCase();

  return (
    <div>
      <p className="font-bold text-slate-800 text-xs sm:text-sm mb-1.5">Profile Photo</p>
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={fullName || 'Student'}
          className="w-28 h-36 object-cover border border-slate-300 rounded-md shadow-xs"
        />
      ) : (
        <div className="w-28 h-36 bg-blue-700 border border-slate-300 rounded-md flex flex-col items-center justify-center text-white shadow-xs">
          <span className="text-2xl font-bold tracking-wider">{initials}</span>
          <span className="text-[10px] text-blue-200 mt-1 uppercase tracking-widest">Photo</span>
        </div>
      )}
    </div>
  );
}

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await studentApi.getProfile();
      if (data.success && data.student) {
        setProfile(data.student);
      } else {
        setError('Failed to load student profile.');
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError('Your session has expired. Please log in again.');
      } else if (status === 404) {
        setError('Student profile record not found in PostgreSQL database.');
      } else if (err.message && !err.response) {
        setError('Unable to connect to server. Please check your network connection.');
      } else {
        setError(err.response?.data?.detail || 'An error occurred while fetching profile.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // -------------------------------------------------------------------------
  // Loading State
  // -------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="w-full space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded-md w-48" />
        <div className="h-10 bg-slate-200 rounded-md w-full max-w-2xl" />
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 bg-slate-200 rounded w-24" />
                <div className="h-4 bg-slate-200 rounded w-36" />
              </div>
            ))}
          </div>
        </div>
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
          onClick={fetchProfile}
          className="px-4 py-2 text-sm font-medium bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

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

  const family = profile.family_details || {};
  const classAndSection = profile.class_name
    ? `${profile.class_name} ${profile.section ? `(${profile.section})` : ''}`
    : null;

  const studentFirstName = profile.full_name?.split(' ')?.[0] || profile.full_name;

  return (
    <div className="w-full space-y-6 text-slate-800">

      {/* ── Welcome / Student Identity Header ── */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 shadow-xs relative overflow-hidden">
        {/* Blue Top Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {getGreeting(studentFirstName)}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Here is your academic overview for today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
            <span className="px-3 py-1.5 bg-blue-50 text-blue-700 font-mono font-bold rounded-md border border-blue-100 shadow-2xs">
              {profile.admission_number}
            </span>
            <span className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-md border border-slate-200">
              Class {profile.class_name || '-'} • Sec {profile.section || '-'}
            </span>
            <span className="px-3 py-1.5 bg-slate-100 text-slate-600 font-semibold rounded-md border border-slate-200">
              AY {profile.academic_year || '2026-2027'}
            </span>
          </div>
        </div>
      </div>

      {/* ── SINGLE Profile Navigation Bar ── */}
      <div className="border-b border-slate-200 overflow-x-auto whitespace-nowrap scrollbar-none">
        <div className="flex items-center gap-2 pb-2">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'px-4 py-2 text-xs sm:text-sm font-medium transition-colors rounded-md select-none border',
                  isActive
                    ? 'bg-blue-600 text-white font-semibold border-blue-600 shadow-xs'
                    : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-slate-200',
                ].join(' ')}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Full-Width Information Container ── */}
      <div className="w-full bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        
        {/* Thin Red Accent Top Border */}
        <div className="h-1 bg-red-600 w-full" />

        <div className="p-5 sm:p-7">

          {/* ── TAB 1: Personal Details ── */}
          {activeTab === 'personal' && (
            <ProfileSection title="Personal Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-8">
                
                {/* Photo in column 1 */}
                <div className="sm:row-span-2">
                  <ProfilePhoto
                    photoUrl={profile.profile_photo}
                    fullName={profile.full_name}
                    admissionNumber={profile.admission_number}
                  />
                </div>

                <ProfileField label="Full Name" value={profile.full_name} />
                <ProfileField label="Student ID" value={profile.student_id} />

                <ProfileField label="Admission Number" value={profile.admission_number} />
                <ProfileField label="Application Number" value={profile.application_number} />
                <ProfileField label="Date of Birth" value={profile.date_of_birth} />

                <ProfileField label="Gender" value={profile.gender} />
                <ProfileField label="Blood Group" value={profile.blood_group} />
                <ProfileField label="Class" value={profile.class_name} />

                <ProfileField label="Section" value={profile.section} />
                <ProfileField label="Roll Number" value={profile.roll_number} />
                <ProfileField label="Academic Year" value={profile.academic_year} />

                <ProfileField label="Batch / Academic Batch" value={profile.batch} />
                <ProfileField label="Date of Admission" value={profile.date_of_admission} />
                <ProfileField label="Student Status" value={profile.student_status} />

                <ProfileField label="School Name" value={profile.school_name} />
                <ProfileField label="Program / Course" value={profile.course_program} />
                <ProfileField label="Medium of Instruction" value={profile.medium_of_instruction} />

              </div>
            </ProfileSection>
          )}

          {/* ── TAB 2: Communication Details ── */}
          {activeTab === 'communication' && (
            <ProfileSection title="Communication Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-8">
                
                <ProfileField label="School Name" value={profile.school_name} />
                <ProfileField label="Class & Section" value={classAndSection} />
                <ProfileField label="Roll Number" value={profile.roll_number} />

                <ProfileField label="Class Teacher" value={profile.class_teacher} />
                <ProfileField label="Admission Number" value={profile.admission_number} />
                <ProfileField label="Date of Admission" value={profile.date_of_admission} />

                <ProfileField label="Student Email" value={profile.email} />
                <ProfileField label="Personal Email" value={profile.personal_email} />
                <ProfileField label="Student Mobile Number" value={profile.student_mobile} />

                <ProfileField label="Alternate Mobile Number" value={profile.alternate_mobile} />
                <ProfileField label="Emergency Contact Number" value={profile.emergency_contact_number} />
                <ProfileField label="Pincode" value={profile.pincode} />

                <ProfileField label="Permanent Address" value={profile.permanent_address || profile.address} className="lg:col-span-2" />
                <ProfileField label="Current Address" value={profile.current_address || profile.address} className="lg:col-span-1" />

                <ProfileField label="City" value={profile.city} />
                <ProfileField label="State" value={profile.state} />
                <ProfileField label="Country" value={profile.country} />

              </div>
            </ProfileSection>
          )}

          {/* ── TAB 3: Other Details ── */}
          {activeTab === 'other' && (
            <ProfileSection title="Other Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-8">
                
                <ProfileField label="Previous School" value={profile.previous_school} />
                <ProfileField label="Previous Class" value={profile.previous_class} />
                <ProfileField label="Transfer Certificate (TC) Number" value={profile.tc_number} />

                <ProfileField label="Admission Category" value={profile.admission_category} />
                <ProfileField label="Student Type" value={profile.student_type} />
                <ProfileField label="Transport Status" value={profile.transport_route ? 'Assigned' : 'Day Scholar'} />

                <ProfileField label="Transport Route" value={profile.transport_route} />
                <ProfileField label="Bus Number" value={profile.bus_number} />
                <ProfileField label="Class Teacher" value={profile.class_teacher} />

                <ProfileField label="Nationality" value={profile.nationality} />
                <ProfileField label="Mother Tongue" value={profile.mother_tongue} />

              </div>
            </ProfileSection>
          )}

          {/* ── TAB 4: Family Details ── */}
          {activeTab === 'family' && (
            <ProfileSection title="Family Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-8">
                
                <ProfileField label="Father's Name" value={family.father_name || profile.parent_name} />
                <ProfileField label="Mother's Name" value={family.mother_name} />
                <ProfileField label="Guardian Name" value={family.guardian_name} />

                <ProfileField label="Father's Occupation" value={family.father_occupation} />
                <ProfileField label="Mother's Occupation" value={family.mother_occupation} />
                <ProfileField label="Guardian Occupation" value={family.guardian_occupation} />

                <ProfileField label="Father Mobile Number" value={family.father_mobile || profile.parent_contact} />
                <ProfileField label="Mother Mobile Number" value={family.mother_mobile} />
                <ProfileField label="Guardian Mobile Number" value={family.guardian_mobile} />

                <ProfileField label="Parent Email" value={family.parent_email} />
                <ProfileField label="Alternate Parent Email" value={family.alternate_parent_email} />
                <ProfileField label="Emergency Contact Name" value={family.emergency_contact_name} />

                <ProfileField label="Emergency Contact Number" value={profile.emergency_contact_number || family.father_mobile} />
                <ProfileField label="Relationship" value={family.emergency_contact_relationship} />
                <ProfileField label="Parent Address" value={family.parent_address || profile.address} className="lg:col-span-1" />

                {family.guardian_address && (
                  <ProfileField label="Guardian Address" value={family.guardian_address} className="lg:col-span-2" />
                )}

              </div>
            </ProfileSection>
          )}

        </div>
      </div>

    </div>
  );
}
