import React from 'react';
import { UserCheck, CheckCircle2, Home, ArrowLeft } from 'lucide-react';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onNavigateLanding?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, onNavigate, onNavigateLanding }) => {
  // Helper to translate current view to a breadcrumb
  const getViewTitle = (view: string) => {
    switch (view) {
      case 'control_center':
        return 'School Administrative Dashboard';
      case 'parent_portal':
        return 'Parent Safeguard & Academic Portal';
      case 'student_performance':
        return 'Pupil Terminal Report Cards & Ranking';
      case 'messages':
        return 'School Circulars & Broadcast Noticeboard';
      case 'students':
        return 'Pupils Directory & Admissions';
      case 'academics':
        return 'Curriculum, Classrooms & Timetables';
      case 'attendance':
        return 'Daily Attendance Register';
      case 'visitors':
        return 'Visitor Management & Gate Log';
      case 'pickups':
        return 'Student Release & Safeguarding Check';
      case 'incidents':
        return 'Safeguarding & Incident Reporting';
      case 'finance':
        return 'Fee Accounting & Ledger';
      case 'procurement':
        return 'Store Requisitions & Procurement';
      case 'assets':
        return 'Institutional Assets Register';
      case 'health':
        return 'Infirmary & Transit Operations';
      case 'workflows':
        return 'Multi-Tier Approvals Inbox';
      case 'compliance':
        return 'Compliance & Policy Auditing';
      case 'audit':
        return 'System Audit Trail';
      default:
        return 'Administrative Dashboard';
    }
  };

  return (
    <header className="relative h-48 sm:h-52 md:h-60 border-b border-amber-500/30 px-6 sm:px-10 flex items-center justify-between z-20 shadow-2xl shrink-0 overflow-hidden bg-slate-950">
      {/* Workspace banner */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src="/school-admin-banner.jpg"
          alt="School Administration Office"
          className="w-full h-full object-cover object-center filter brightness-[0.72] contrast-[1.1] saturate-[1.1] scale-100"
        />
        {/* Subtle cinematic gradient vignette preserving photo visibility and text legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/30 to-slate-950/80" />
        <div className="absolute inset-0 bg-radial-at-c from-transparent via-slate-950/20 to-slate-950/60" />
      </div>

      {/* Left Counter-Balance Zone */}
      <div className="hidden lg:flex w-52 shrink-0 items-center">
        {/* Left balance spacer */}
      </div>

      {/* Center Zone: Pure Bold Centered Header Title */}
      <div className="flex-1 flex items-center justify-center text-center px-4 relative z-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-widest uppercase font-sans drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)]">
          {currentView === 'control_center' ? 'SCHOOL ADMINISTRATIVE DASHBOARD' : getViewTitle(currentView).toUpperCase()}
        </h1>
      </div>

      {/* Right Zone: Approvals Inbox Quick Action */}
      <div className="flex items-center gap-3.5 shrink-0 relative z-10 w-52 justify-end">
        <button
          onClick={() => onNavigate('workflows')}
          className="btn-spill btn-spill-amber flex items-center gap-2.5 px-5 py-3 rounded-xl bg-amber-500 text-xs sm:text-sm font-black text-slate-950 shadow-xl shadow-amber-500/30 border border-amber-300/40 transition-all cursor-pointer shrink-0"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Approvals Inbox</span>
        </button>
      </div>
    </header>
  );
};
