import React from 'react';
import { useQuery } from 'convex/react';
import { CalendarCheck } from 'lucide-react';
import { api } from '../../../convex/_generated/api';
import { ConvexErrorBoundary } from '../common/ConvexErrorBoundary';

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function LiveWardAttendance() {
  const localDate = getLocalDate();
  const wards = useQuery(api.attendance.myWardAttendance, { localDate });

  return (
    <section id="live-attendance" className="rounded-2xl border border-white/90 bg-white/90 p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <CalendarCheck className="h-5 w-5 text-sky-700" />
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-900">
            Today&apos;s attendance · live
          </h2>
          <p className="text-xs font-medium text-slate-600">Date: {localDate}</p>
        </div>
      </div>

      {wards === undefined ? (
        <p className="text-sm text-slate-600">Loading your linked students&apos; attendance...</p>
      ) : wards.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          No students are linked to this parent account in LEVAD yet.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200">
          {wards.map((ward) => (
            <li
              key={ward.studentId}
              className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <span className="font-bold text-slate-900">{ward.displayName}</span>
              <span
                className={`text-xs font-black uppercase ${
                  ward.status === 'PRESENT'
                    ? 'text-emerald-800'
                    : ward.status === 'LATE'
                      ? 'text-amber-800'
                      : ward.status === 'ABSENT'
                        ? 'text-rose-800'
                        : ward.status === 'EXCUSED'
                          ? 'text-sky-800'
                          : 'text-slate-600'
                }`}
              >
                {ward.status ?? 'Not recorded yet'}
                {ward.recordedAt !== null &&
                  ` · ${new Date(ward.recordedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export const ParentAttendancePanel: React.FC = () => (
  <ConvexErrorBoundary>
    <LiveWardAttendance />
  </ConvexErrorBoundary>
);
