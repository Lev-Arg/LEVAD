import React from 'react';
import { CalendarCheck, GraduationCap, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface TeacherDashboardProps {
  onNavigate: (view: string) => void;
}

export const TeacherDashboardView: React.FC<TeacherDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-4xl space-y-5 text-slate-900">
      <header className="rounded-2xl bg-slate-900 p-6 text-white shadow-md">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-7 w-7 text-sky-300" />
          <div>
            <h1 className="text-xl font-black">{user?.fullName || 'Teacher Workspace'}</h1>
            <p className="mt-1 text-sm text-slate-300">LEVAD teacher portal</p>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-sky-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black">
              <CalendarCheck className="h-5 w-5 text-sky-700" />
              Class attendance
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-600">
              The Convex attendance register checks your active school membership and class
              assignment on the backend. Use it for attendance; older dashboard actions have
              been removed.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800"
          >
            Open secure register
          </button>
        </div>
      </section>

      <section role="status" className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <p className="text-sm leading-relaxed">
          Student records, parent messages, pickup authorizations, and timetable data are
          unavailable in this legacy dashboard until they are provided by school-scoped backend
          workflows. No sample student counts or timetable entries are shown.
        </p>
      </section>
    </div>
  );
};
