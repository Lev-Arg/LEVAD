import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Award,
  Search,
  Filter,
  CheckCircle2,
  Edit3,
  Printer,
  ChevronRight,
  TrendingUp,
  FileCheck,
  UserCheck,
  Save,
  X,
  BookOpen
} from 'lucide-react';
import { api } from '../../lib/api';

export const StudentPerformanceView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [performanceList, setPerformanceList] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  // Grade edit modal
  const [editingGrade, setEditingGrade] = useState<{
    student: any;
    subject: any;
    continuousScore: number;
    examScore: number;
    teacherRemarks: string;
  } | null>(null);
  const [savingGrade, setSavingGrade] = useState(false);

  const loadPerformance = async () => {
    setLoading(true);
    try {
      const data = await api.academics.getPerformance({
        classId: selectedClassId || undefined,
      });
      setPerformanceList(data);
      if (data.length > 0 && !selectedStudent) {
        setSelectedStudent(data[0]);
      } else if (selectedStudent) {
        const found = data.find((d: any) => d.studentId === selectedStudent.studentId);
        if (found) setSelectedStudent(found);
      }
    } catch (err) {
      console.error('Failed to load academic performance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPerformance();
  }, [selectedClassId]);

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGrade) return;
    setSavingGrade(true);
    try {
      await api.academics.recordGrade({
        studentId: editingGrade.student.studentId,
        subjectId: editingGrade.subject.subjectId,
        continuousScore: editingGrade.continuousScore,
        examScore: editingGrade.examScore,
        teacherRemarks: editingGrade.teacherRemarks,
      });
      await loadPerformance();
      setEditingGrade(null);
    } catch (err: any) {
      alert(err.message || 'Failed to update academic score');
    } finally {
      setSavingGrade(false);
    }
  };

  const filteredStudents = performanceList.filter((p) => {
    const term = searchTerm.toLowerCase();
    return (
      p.fullName.toLowerCase().includes(term) ||
      p.studentNumber.toLowerCase().includes(term) ||
      p.className.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 text-slate-900">
      {/* Top Banner Card */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 shadow-sm shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">Pupil Performance &amp; Terminal Ranking</h1>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-800 shadow-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-400/20 outline-none cursor-pointer"
          >
            <option value="">All Academic Classes</option>
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search pupil name or number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 placeholder-slate-500 shadow-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-400/20 outline-none w-60"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-700 text-sm font-bold">
          Loading pupil academic rankings and subject mastery matrices...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
          {/* Left Column: Student Roster & Rankings (5 cols) */}
          <div className="lg:col-span-5 bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl flex flex-col min-h-0 overflow-hidden shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
            <div className="p-4 border-b border-slate-200 bg-slate-50/90 flex items-center justify-between">
              <span className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Pupils Ranked in Cohort ({filteredStudents.length})
              </span>
              <span className="text-xs text-amber-900 font-black font-mono bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                Ranked by Terminal Aggregate
              </span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1.5 max-h-[620px]">
              {filteredStudents.map((stud) => {
                const isSelected = selectedStudent?.studentId === stud.studentId;
                return (
                  <button
                    key={stud.studentId}
                    onClick={() => setSelectedStudent(stud)}
                    className={`w-full text-left p-3.5 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-amber-100/70 border border-amber-400 text-slate-950 shadow-sm ring-1 ring-amber-400/30'
                        : 'hover:bg-slate-100/80 border border-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-black text-sm shrink-0 ${
                        stud.positionInClass === 1
                          ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30'
                          : stud.positionInClass === 2
                          ? 'bg-slate-300 text-slate-950 font-black'
                          : stud.positionInClass === 3
                          ? 'bg-amber-800 text-white font-black'
                          : 'bg-slate-200 text-slate-800 font-bold'
                      }`}>
                        #{stud.positionInClass}
                      </div>
                      <div>
                        <div className="font-black text-sm text-slate-950">{stud.fullName}</div>
                        <div className="text-xs text-slate-700 font-mono font-semibold">
                          {stud.studentNumber} • {stud.className}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-black font-mono text-amber-800">
                        {stud.averagePercentage}%
                      </div>
                      <div className="text-xs text-slate-700 font-semibold">
                        Att: {stud.attendance?.attendancePercentage}%
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Performance Matrix of Selected Pupil (7 cols) */}
          <div className="lg:col-span-7 bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl flex flex-col min-h-0 overflow-y-auto p-6 space-y-5 shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
            {selectedStudent ? (
              <>
                {/* Pupil Header */}
                <div className="flex items-start justify-between pb-4 border-b border-slate-200">
                  <div className="flex items-start gap-3.5">
                    <img
                      src="/royal-crown-crest.png"
                      alt="LEVAD"
                      className="w-14 h-14 object-contain rounded-xl bg-amber-500/10 border border-amber-300/60 p-1 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs text-amber-900 font-black bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                          {selectedStudent.studentNumber}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs text-slate-800 font-bold">{selectedStudent.className}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs text-slate-700 font-semibold">Room: {selectedStudent.roomNumber}</span>
                      </div>
                      <h2 className="text-xl font-black text-slate-950 mt-1.5">{selectedStudent.fullName}</h2>
                      <p className="text-xs text-slate-700 mt-1 font-bold">
                        Academic Year: <span className="text-slate-900">{selectedStudent.academicYearName}</span> &middot; Term: <span className="text-slate-900">{selectedStudent.termName}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs text-slate-700 uppercase tracking-wider block font-bold">Cohort Position</span>
                    <span className="text-3xl font-black text-amber-600 font-mono">
                      #{selectedStudent.positionInClass}
                      <span className="text-sm text-slate-600 font-bold"> / {selectedStudent.totalPupilsInClass}</span>
                    </span>
                  </div>
                </div>

                {/* Score Breakdown Table */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                      Ghana Basic Education Subject Marks
                    </h3>
                    <span className="text-xs text-slate-700 font-semibold flex items-center gap-1">
                      Click <Edit3 className="w-3.5 h-3.5 text-amber-600" /> to modify scores
                    </span>
                  </div>

                  <div className="overflow-x-auto border border-slate-300 rounded-xl bg-white shadow-sm">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-100 text-slate-900 font-black text-xs uppercase tracking-wider">
                          <th className="py-3 px-3.5">Subject</th>
                          <th className="py-3 px-2 text-center">C.A. (30%)</th>
                          <th className="py-3 px-2 text-center">Exam (70%)</th>
                          <th className="py-3 px-2 text-center">Total (100%)</th>
                          <th className="py-3 px-2 text-center">Grade</th>
                          <th className="py-3 px-2 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {selectedStudent.subjectScores?.map((sub: any, i: number) => (
                          <tr key={i} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-3.5 font-black text-slate-950">
                              {sub.subjectName}
                              <span className="text-xs text-slate-600 font-mono block font-bold">{sub.subjectCode}</span>
                            </td>
                            <td className="py-3 px-2 text-center font-mono text-slate-900 font-bold text-sm">
                              {sub.continuousScore}
                            </td>
                            <td className="py-3 px-2 text-center font-mono text-slate-900 font-bold text-sm">
                              {sub.examScore}
                            </td>
                            <td className="py-3 px-2 text-center font-mono font-black text-amber-700 text-base">
                              {sub.totalScore}%
                            </td>
                            <td className="py-3 px-2 text-center">
                              <span className="px-2.5 py-1 rounded text-xs font-black font-mono bg-slate-100 text-slate-900 border border-slate-300">
                                Gr. {sub.grade}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-center">
                              <button
                                onClick={() => setEditingGrade({
                                  student: selectedStudent,
                                  subject: sub,
                                  continuousScore: sub.continuousScore,
                                  examScore: sub.examScore,
                                  teacherRemarks: sub.teacherRemarks || '',
                                })}
                                className="p-2 rounded-lg hover:bg-amber-100 text-amber-800 cursor-pointer transition-colors"
                                title="Edit pupil score"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Affective Assessment & Teacher Endorsements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-sm shadow-sm">
                    <span className="font-black text-slate-900 uppercase tracking-wider block text-xs">
                      Affective Traits &amp; Psychomotor Evaluation:
                    </span>
                    <div className="space-y-1.5 text-slate-800 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-700">Punctuality:</span>
                        <span className="font-black text-emerald-800">{selectedStudent.affectiveTraits?.punctuality}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-700">Classroom Conduct:</span>
                        <span className="font-black text-emerald-800">{selectedStudent.affectiveTraits?.classConduct}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-700">Neatness &amp; Uniform:</span>
                        <span className="font-black text-slate-900">{selectedStudent.affectiveTraits?.neatness}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-700">Team Participation:</span>
                        <span className="font-black text-slate-900">{selectedStudent.affectiveTraits?.teamwork}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl space-y-2 text-sm shadow-sm">
                    <span className="font-black text-amber-950 uppercase tracking-wider block text-xs">
                      Headmistress Terminal Endorsement:
                    </span>
                    <p className="text-slate-900 italic font-serif leading-relaxed text-sm">
                      &ldquo;{selectedStudent.headmistressRemarks}&rdquo;
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center py-20 text-slate-700 text-sm font-bold">
                Select a pupil from the cohort list to inspect full academic record.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grade Edit Modal */}
      {editingGrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-white border border-amber-500/40 rounded-2xl shadow-2xl p-6 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-black text-slate-950 uppercase tracking-wider">
                Update Scores: {editingGrade.subject.subjectName}
              </h3>
              <button
                onClick={() => setEditingGrade(null)}
                className="text-slate-600 hover:text-slate-950 cursor-pointer p-1.5 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGrade} className="space-y-4 pt-4 text-sm">
              <div className="p-3.5 bg-slate-100 rounded-xl border border-slate-300">
                <span className="text-slate-700 block text-xs font-bold uppercase tracking-wider">Pupil:</span>
                <span className="font-black text-slate-950 text-base">{editingGrade.student.fullName}</span>
                <span className="text-slate-700 text-xs block font-mono font-bold">{editingGrade.student.studentNumber}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-800 font-black text-xs uppercase tracking-wider mb-1">
                    Continuous Assessment (Max 30)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    required
                    value={editingGrade.continuousScore}
                    onChange={(e) => setEditingGrade({ ...editingGrade, continuousScore: Number(e.target.value) })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-slate-950 font-mono font-bold focus:border-amber-500 focus:bg-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-800 font-black text-xs uppercase tracking-wider mb-1">
                    Terminal Exam (Max 70)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="70"
                    required
                    value={editingGrade.examScore}
                    onChange={(e) => setEditingGrade({ ...editingGrade, examScore: Number(e.target.value) })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-slate-950 font-mono font-bold focus:border-amber-500 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-800 font-black text-xs uppercase tracking-wider mb-1">Teacher Remarks for Subject</label>
                <textarea
                  rows={2}
                  value={editingGrade.teacherRemarks}
                  onChange={(e) => setEditingGrade({ ...editingGrade, teacherRemarks: e.target.value })}
                  placeholder="e.g. Excellent grasp of scientific inquiry."
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-slate-950 font-medium focus:border-amber-500 focus:bg-white outline-none text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingGrade(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-800 hover:bg-slate-100 font-bold cursor-pointer text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingGrade}
                  className="btn-spill btn-spill-amber px-5 py-2.5 bg-amber-500 text-slate-950 font-black rounded-xl uppercase tracking-wider cursor-pointer shadow-md text-sm"
                >
                  {savingGrade ? 'Saving...' : 'Save & Recalculate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
