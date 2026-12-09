/**
 * AuthLayout.jsx — Centered layout wrapper for public auth pages (Login, etc.)
 *
 * Layout:
 *   LEFT  (~35%) — dark school branding panel with logo_image + feature list
 *   RIGHT (~65%) — light login content area with studentsphoto subtle watermark
 *
 * The student photo watermark lives on the RIGHT (light) side only.
 * The left dark panel keeps its existing clean branding.
 * All authentication logic is untouched — only visual structure changes.
 */

import { schoolBranding } from '../config/schoolBranding';

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'LEARN',
    desc: 'Access study materials',
  },
  {
    step: '02',
    title: 'TRACK',
    desc: 'Monitor attendance',
  },
  {
    step: '03',
    title: 'PERFORM',
    desc: 'View examination results',
  },
  {
    step: '04',
    title: 'GROW',
    desc: 'Stay connected with school',
  },
];

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex bg-white">

      {/* ================================================================
          LEFT BRANDING PANEL — dark, minimal, clean & aligned
          ================================================================ */}
      <div className="hidden lg:flex flex-col justify-between w-[360px] xl:w-[390px] shrink-0 bg-[#0f172a] p-8 xl:p-10 relative overflow-hidden">

        {/* Subtle geometric texture (unchanged) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #ffffff 0, #ffffff 1px, transparent 0, transparent 50%)',
            backgroundSize: '24px 24px',
            opacity: 0.025,
          }}
        />

        {/* ── Content Container (Uniform Left Alignment) ── */}
        <div className="relative z-10 flex flex-col gap-7 my-auto">

          {/* 1. Compact Branding Header — shifted slightly upward */}
          <div className="flex items-center gap-3.5 -translate-y-20">
            <div className="w-[58px] h-[55px] rounded-md bg-white flex items-center justify-center p-1 shrink-0 shadow-sm overflow-hidden">
              <img
                src={schoolBranding.logo}
                alt={`${schoolBranding.schoolName} logo`}
                className="w-full h-full object-contain"
                loading="eager"
              />
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold text-sm leading-snug truncate">
                Crescent Castle
              </p>
              <p className="text-slate-400 text-xs leading-snug">
                Public School
              </p>
              <p className="text-blue-400 text-[10px] uppercase tracking-widest font-semibold mt-0.5">
                E-Campus
              </p>
            </div>
          </div>

          {/* 2. Compact Student Portal Intro */}
          <div>
            <h1 className="text-xl xl:text-2xl font-bold text-white tracking-tight mb-1.5">
              Student Portal
            </h1>
            <p className="text-slate-400 text-xs leading-relaxed">
              Access your academic information, attendance records, results,
              timetable, and more — all in one place.
            </p>
          </div>

          {/* 3. Minimal Academic Journey Timeline */}
          <div>
            <p className="text-[11px] font-bold tracking-wider text-blue-400 uppercase mb-3.5">
              YOUR ACADEMIC JOURNEY
            </p>

            <div className="space-y-6">
              {JOURNEY_STEPS.map((item, index) => {
                const isLast = index === JOURNEY_STEPS.length - 1;
                return (
                  <div key={item.step} className="relative flex items-start gap-3">
                    {/* Subtle connecting vertical line */}
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[11px] top-[22px] bottom-[-8px] w-px bg-slate-800"
                      />
                    )}

                    {/* Small numbered marker */}
                    <div className="w-[22px] h-[22px] rounded-full bg-blue-950 border border-blue-500/30 text-blue-400 text-[10px] font-mono font-bold flex items-center justify-center shrink-0 relative z-10">
                      {item.step}
                    </div>

                    {/* Text content */}
                    <div className="min-w-0 pt-0.5">
                      <p className="text-white text-xs font-semibold tracking-wide uppercase">
                        {item.title}
                      </p>
                      <p className="text-slate-400 text-xs leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* ── Footer ── */}
        <p className="relative z-10 text-slate-500 text-xs mt-6">
          © {new Date().getFullYear()} {schoolBranding.schoolName}
        </p>
      </div>

      {/* ================================================================
          RIGHT CONTENT AREA — light, flex-1
          Contains: studentsphoto watermark (bottom layer) + login form (top)
          ================================================================ */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 relative overflow-hidden bg-slate-50">

        {/* ── Student photo watermark — RIGHT side only ── */}
        {/* Layer 0: the actual photo watermark */}
        <img
          src={schoolBranding.loginWatermark}
          alt=""
          role="presentation"
          aria-hidden="true"
          loading="eager"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: 0.22,
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 0,
          }}
        />

        {/* Layer 1: subtle light overlay so watermark is clearly visible */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 60% 40%, rgba(248,250,252,0.15) 0%, rgba(248,250,252,0.35) 100%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        {/* ── Login content — sits above watermark ── */}
        <div className="relative w-full max-w-sm z-10">

          {/* Mobile-only logo (shown when left panel is hidden) */}
          <div className="flex lg:hidden flex-col items-center gap-2 mb-8">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-white shadow-md border border-slate-200 flex items-center justify-center">
              <img
                src={schoolBranding.logo}
                alt={`${schoolBranding.schoolName} logo`}
                className="w-full h-full object-contain p-1"
                loading="eager"
              />
            </div>
            <div className="text-center">
              <p className="font-bold text-slate-800 text-sm">{schoolBranding.schoolName}</p>
              <p className="text-slate-500 text-xs">E-Campus Student Portal</p>
            </div>
          </div>

          {/* The login form (children = LoginPage form content) */}
          {children}

        </div>
      </div>
    </div>
  );
}
