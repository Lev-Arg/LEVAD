import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { CalendarCheck, CheckCircle2, Save, ShieldCheck } from 'lucide-react';
import type { Id } from '../../../convex/_generated/dataModel';
import { api } from '../../../convex/_generated/api';
import { ConvexErrorBoundary } from '../common/ConvexErrorBoundary';

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
type AttendanceDraft = Record<string, { status: AttendanceStatus; notes: string }>;

const statuses: AttendanceStatus[] = ['PRESENT', 'LATE', 'ABSENT', 'EXCUSED'];

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function ConvexAttendanceRegister() {
  const classes = useQuery(api.attendance.myTeacherClasses, {});
  const recordAttendance = useMutation(api.attendance.recordClassAttendance);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedDate, setSelectedDate] = useState(getLocalDate);
  const [roster, setRoster] = useState<AttendanceDraft>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!classes?.length) {
      setSelectedClassId('');
      return;
    }
    if (!classes.some((classRecord) => classRecord.classId === selectedClassId)) {
      setSelectedClassId(classes[0].classId);
    }
  }, [classes, selectedClassId]);

  const register = useQuery(
    api.attendance.teacherClassRegister,
    selectedClassId
      ? {
          classId: selectedClassId as Id<'classes'>,
          localDate: selectedDate,
        }
      : 'skip',
  );

  useEffect(() => {
    if (!register) return;
    const savedDraft = register.students.reduce<AttendanceDraft>((draft, student) => {
      draft[student.studentId] = {
        status: student.status ?? 'PRESENT',
        notes: student.notes ?? '',
      };
      return draft;
    }, {});
    setRoster(savedDraft);
    setSaveError(null);
    setSaveMessage(null);
  }, [register]);

  const handleSave = async () => {
    if (!register || !selectedClassId || register.students.length === 0) return;

    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      const result = await recordAttendance({
        classId: selectedClassId as Id<'classes'>,
        localDate: selectedDate,
        records: register.students.map((student) => ({
          studentId: student.studentId,
          status: roster[student.studentId]?.status ?? 'PRESENT',
          notes: roster[student.studentId]?.notes.trim() || undefined,
        })),
      });
      setSaveMessage(
        result.createdCount === 0
          ? 'This register was already recorded and is unchanged.'
          : `Attendance saved for ${result.createdCount} student${result.createdCount === 1 ? '' : 's'}.`,
      );
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Attendance could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  if (!classes) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6 text-slate-900">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/90 bg-white/85 p-5 shadow-xs backdrop-blur-xl sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-sky-700" />
            <h1 className="text-xl font-black text-slate-900">Attendance Register</h1>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-600">
            Live teacher register · secured by Convex school assignments
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={!register || register.students.length === 0 || saving}
          className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-black text-white shadow-sm hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Register'}
        </button>
      </div>

      {classes.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-sm text-amber-950">
          No Convex class assignments are linked to this account yet. A school administrator must
          provision your teacher membership and class assignment before attendance can be recorded.
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/90 bg-white/85 p-4 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-800">
              Class
              <select
                value={selectedClassId}
                onChange={(event) => setSelectedClassId(event.target.value)}
                className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-bold text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none"
              >
                {classes.map((classRecord) => (
                  <option key={classRecord.classId} value={classRecord.classId}>
                    {classRecord.className}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm font-bold text-slate-800">
              Session date
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono font-bold text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none"
              />
            </label>
          </div>

          {!register ? (
            <LoadingState />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/90 bg-white/85 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-4 sm:p-5">
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-900">
                  {register.className} · {register.students.length} students
                </h2>
                <span className="text-xs font-bold text-slate-600">Selected date: {selectedDate}</span>
              </div>
              {register.students.length === 0 ? (
                <p className="p-8 text-center text-sm font-medium text-slate-600">
                  No active students are enrolled in this class.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-800">
                    <thead className="border-b border-slate-200 bg-slate-100 text-xs font-black uppercase tracking-wider text-slate-800">
                      <tr>
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Attendance status</th>
                        <th className="px-4 py-3">Note</th>
                        <th className="px-4 py-3">Record</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {register.students.map((student) => {
                        const saved = student.status !== null;
                        const entry = roster[student.studentId] ?? { status: 'PRESENT', notes: '' };
                        return (
                          <tr key={student.studentId} className="hover:bg-slate-50">
                            <td className="px-4 py-3.5 font-bold text-slate-950">
                              {student.displayName}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex flex-wrap gap-1.5">
                                {statuses.map((status) => (
                                  <button
                                    key={status}
                                    type="button"
                                    disabled={saved}
                                    aria-pressed={entry.status === status}
                                    onClick={() =>
                                      setRoster((current) => ({
                                        ...current,
                                        [student.studentId]: { ...entry, status },
                                      }))
                                    }
                                    className={`rounded-lg px-2.5 py-1.5 text-[10px] font-black tracking-wide disabled:cursor-not-allowed ${
                                      entry.status === status
                                        ? status === 'PRESENT'
                                          ? 'bg-emerald-600 text-white'
                                          : status === 'LATE'
                                            ? 'bg-amber-400 text-slate-950'
                                            : status === 'ABSENT'
                                              ? 'bg-rose-600 text-white'
                                              : 'bg-sky-600 text-white'
                                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                                    }`}
                                  >
                                    {status}
                                  </button>
                                ))}
                              </div>
                            </td>
                            <td className="min-w-52 px-4 py-3.5">
                              <input
                                type="text"
                                value={entry.notes}
                                maxLength={500}
                                disabled={saved}
                                placeholder="Optional note"
                                onChange={(event) =>
                                  setRoster((current) => ({
                                    ...current,
                                    [student.studentId]: { ...entry, notes: event.target.value },
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs disabled:bg-slate-100"
                              />
                            </td>
                            <td className="px-4 py-3.5">
                              {saved ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Recorded
                                </span>
                              ) : (
                                <span className="text-xs font-medium text-slate-500">Not saved</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {saveError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          Attendance could not be saved: {saveError}
        </p>
      )}
      {saveMessage && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          {saveMessage}
        </p>
      )}

      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white/75 p-4 text-xs leading-relaxed text-slate-700">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
        <p>
          Submitted records are immutable in this proof workflow. Changes require a governed
          correction process, which is not yet available in the Convex implementation.
        </p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-40 items-center justify-center rounded-2xl border border-slate-200 bg-white/80 text-sm font-medium text-slate-600">
      Connecting to live attendance...
    </div>
  );
}

export const AttendanceEngineView: React.FC = () => (
  <ConvexErrorBoundary>
    <ConvexAttendanceRegister />
  </ConvexErrorBoundary>
);
