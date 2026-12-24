import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Calendar,
  BookOpen,
  Award,
  Clock,
  Plus,
  X,
  CheckCircle2,
  Lock,
  Sparkles,
  School,
  UserCheck,
} from 'lucide-react';
import { STANDARD_CLASS_STAGES, STANDARD_CURRICULUM_SUBJECTS } from '../../lib/curriculumStandards';

export const AcademicsView: React.FC = () => {
  const { user } = useAuth();
  const canManageAcademicSetup =
    user?.role === 'PLATFORM_ADMIN' || user?.role === 'HEAD_TEACHER';
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'timetable' | 'curriculum' | 'assessments'>('timetable');

  // Modals
  const [showClassModal, setShowClassModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showTimetableModal, setShowTimetableModal] = useState(false);

  const [classForm, setClassForm] = useState({
    name: '',
    gradeLevel: 1,
    stream: '',
    roomNumber: '',
    capacity: 35,
    classTeacherId: '',
  });

  const [subjectForm, setSubjectForm] = useState({
    name: '',
    code: '',
  });

  const [timetableForm, setTimetableForm] = useState({
    classId: '',
    subjectId: '',
    teacherId: '',
    dayOfWeek: 'MONDAY',
    startTime: '08:00',
    endTime: '09:00',
    room: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.academics.getClasses();
      setData(res);
      if (res.classes?.length > 0 && !timetableForm.classId) {
        setTimetableForm(prev => ({
          ...prev,
          classId: res.classes[0].id,
          subjectId: res.subjects?.[0]?.id || '',
        }));
      }
    } catch (err) {
      console.error('Failed to load academics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAcademicSetup) {
      alert('Only school administrators and head teachers can manage academic setup.');
      return;
    }

    try {
      await api.academics.createClass(classForm);
      setShowClassModal(false);
      setClassForm({
        name: '',
        gradeLevel: 1,
        stream: '',
        roomNumber: '',
        capacity: 35,
        classTeacherId: '',
      });
      await loadData();
    } catch (err: any) {
      alert(`Error creating classroom: ${err.message}`);
    }
  };

  const handleApplyClassStagePreset = (stage: typeof STANDARD_CLASS_STAGES[0]) => {
    if (!canManageAcademicSetup) return;

    setClassForm({
      name: stage.name,
      gradeLevel: stage.gradeLevel,
      stream: 'Stream A',
      roomNumber: '',
      capacity: 35,
      classTeacherId: '',
    });
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAcademicSetup) {
      alert('Only school administrators and head teachers can manage academic setup.');
      return;
    }

    try {
      await api.academics.createSubject(subjectForm);
      setShowSubjectModal(false);
      setSubjectForm({ name: '', code: '' });
      await loadData();
    } catch (err: any) {
      alert(`Error creating subject: ${err.message}`);
    }
  };

  const handleApplySubjectPreset = (preset: typeof STANDARD_CURRICULUM_SUBJECTS[0]) => {
    if (!canManageAcademicSetup) return;

    setSubjectForm({
      name: preset.name,
      code: preset.code,
    });
  };

  const handleCreateTimetableSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.academics.createTimetableSlot(timetableForm);
      setShowTimetableModal(false);
      await loadData();
    } catch (err: any) {
      alert(`Error scheduling slot: ${err.message}`);
    }
  };

  if (loading || !data) {
    return <div className="text-slate-500 p-12 text-center text-xs font-medium">Loading academic schedules &amp; curriculum...</div>;
  }

  const { classes = [], subjects = [], assessments = [], staff = [] } = data;

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">Academics &amp; Timetable</h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {activeTab === 'timetable' && (
            <>
              {canManageAcademicSetup && (
                <button
                  onClick={() => setShowClassModal(true)}
                  className="btn-spill btn-spill-sky flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 shadow-sm cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Classroom</span>
                </button>
              )}
              {classes.length > 0 && subjects.length > 0 && (
                <button
                  onClick={() => setShowTimetableModal(true)}
                  className="btn-spill btn-spill-sky flex items-center gap-1.5 px-5 py-2 rounded-xl bg-sky-600 text-xs font-black text-white shadow-md cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Timetable Slot</span>
                </button>
              )}
            </>
          )}

          {activeTab === 'curriculum' && canManageAcademicSetup && (
            <button
              onClick={() => setShowSubjectModal(true)}
              className="btn-spill btn-spill-sky flex items-center gap-1.5 px-5 py-2 rounded-xl bg-sky-600 text-xs font-black text-white shadow-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Subject</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-300">
        <button
          onClick={() => setActiveTab('timetable')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'timetable'
              ? 'border-sky-600 text-sky-900 bg-sky-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Classrooms &amp; Timetables ({classes.length})
        </button>
        <button
          onClick={() => setActiveTab('curriculum')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'curriculum'
              ? 'border-sky-600 text-sky-900 bg-sky-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Curriculum Subjects ({subjects.length})
        </button>
        <button
          onClick={() => setActiveTab('assessments')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'assessments'
              ? 'border-sky-600 text-sky-900 bg-sky-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <Award className="w-4 h-4" />
          Assessments &amp; Moderation ({assessments.length})
        </button>
      </div>

      {/* Timetable & Classes Tab */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          {classes.length === 0 ? (
            <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-12 text-center space-y-4 shadow-sm">
              <School className="w-12 h-12 text-slate-500 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-950">No Classrooms Configured</h3>
              </div>

              {canManageAcademicSetup && (
                <div className="pt-2 max-w-xl mx-auto">
                  <div className="text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                    Select a standard stage to quickly add:
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {STANDARD_CLASS_STAGES.slice(0, 8).map(stage => (
                      <button
                        key={stage.code}
                        onClick={() => {
                          setClassForm({
                            name: stage.name,
                            gradeLevel: stage.gradeLevel,
                            stream: 'Stream A',
                            roomNumber: '',
                            capacity: 35,
                            classTeacherId: '',
                          });
                          setShowClassModal(true);
                        }}
                        className="px-3.5 py-2 text-xs rounded-xl bg-white hover:bg-sky-50 text-slate-900 border border-slate-300 hover:border-sky-400 transition-colors shadow-xs font-bold cursor-pointer"
                      >
                        {stage.name}
                      </button>
                    ))}
                    <button
                      onClick={() => setShowClassModal(true)}
                      className="px-3.5 py-2 text-xs rounded-xl bg-sky-100 text-sky-950 border border-sky-300 hover:bg-sky-200 font-black transition-colors cursor-pointer"
                    >
                      + More stages...
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            classes.map((cls: any) => (
              <div key={cls.id} className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-lg font-black text-slate-950">{cls.name}</h3>
                    <div className="text-xs sm:text-sm text-slate-700 mt-1 font-medium">
                      {cls.stream && <span>Stream: <span className="text-sky-900 font-bold">{cls.stream}</span> • </span>}
                      {cls.roomNumber && <span>Classroom: <strong className="text-slate-900">{cls.roomNumber}</strong> • </span>}
                      <span>Class Teacher: <strong className="text-slate-950">{cls.classTeacherName}</strong></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-slate-200 text-slate-900 px-3 py-1 rounded-full border border-slate-300 font-mono font-black">
                      {cls.enrolledCount} Pupils Enrolled
                    </span>
                    <button
                      onClick={() => {
                        setTimetableForm(prev => ({ ...prev, classId: cls.id }));
                        setShowTimetableModal(true);
                      }}
                      className="btn-spill btn-spill-sky px-3.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-900 rounded-xl text-xs font-black border border-sky-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-sky-700" />
                      Add Slot
                    </button>
                  </div>
                </div>

                {cls.timetable?.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 text-center font-bold">
                    No weekly timetable slots scheduled for this class yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {cls.timetable.map((slot: any) => (
                      <div key={slot.id} className="bg-slate-50 border border-slate-300 rounded-xl p-3.5 space-y-2 shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300 font-mono">
                            {slot.dayOfWeek}
                          </span>
                          <span className="text-xs text-slate-700 font-mono font-bold">
                            {slot.startTime} – {slot.endTime}
                          </span>
                        </div>
                        <div>
                          <div className="font-black text-slate-950 text-sm">{slot.subject} ({slot.code})</div>
                          <div className="text-xs text-sky-900 font-bold mt-0.5">
                            Teacher: <span className="text-slate-800 font-bold">{slot.teacherName || 'Subject Teacher'}</span>
                          </div>
                        </div>
                        <div className="text-xs text-slate-700 flex items-center justify-between pt-1.5 border-t border-slate-200 font-medium">
                          <span>Room: <strong className="text-slate-950">{slot.room}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Curriculum Subjects Tab */}
      {activeTab === 'curriculum' && (
        <div className="space-y-4">
          {/* Quick Subject Presets Banner */}
          {canManageAcademicSetup && (
            <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 shadow-sm">
              <div className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                Standard Curriculum Presets
              </div>
              <div className="flex flex-wrap gap-2">
                {STANDARD_CURRICULUM_SUBJECTS.map(subj => {
                  const alreadyAdded = subjects.some((s: any) => s.code === subj.code);
                  return (
                    <button
                      key={subj.code}
                      disabled={alreadyAdded}
                      onClick={() => {
                        handleApplySubjectPreset(subj);
                        setShowSubjectModal(true);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                        alreadyAdded
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-white hover:bg-sky-50 text-slate-900 border-slate-300 hover:border-sky-400 shadow-xs'
                      }`}
                    >
                      <span>{subj.name}</span>
                      <span className="font-mono text-xs text-sky-800 font-black">({subj.code})</span>
                      {alreadyAdded && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {subjects.length === 0 ? (
            <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-12 text-center space-y-3 shadow-sm">
              <BookOpen className="w-10 h-10 text-slate-500 mx-auto" />
              <h3 className="text-base font-black text-slate-900">No Subjects Configured Yet</h3>
              {canManageAcademicSetup && (
                <button
                  onClick={() => setShowSubjectModal(true)}
                  className="btn-spill btn-spill-sky mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 text-white rounded-xl text-xs font-black shadow-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add First Subject</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map((subj: any) => (
                <div key={subj.id} className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 space-y-2 shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-sky-900 px-3 py-1 rounded-full bg-sky-100 border border-sky-300">
                      {subj.code}
                    </span>
                  </div>
                  <h3 className="font-black text-slate-950 text-base">{subj.name}</h3>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Assessments Tab */}
      {activeTab === 'assessments' && (
        <div className="space-y-4">
          {assessments.length === 0 ? (
            <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-12 text-center space-y-2 shadow-sm">
              <Award className="w-10 h-10 text-slate-500 mx-auto" />
              <h3 className="text-base font-black text-slate-950">No Assessments Scheduled</h3>
            </div>
          ) : (
            assessments.map((asm: any) => (
              <div key={asm.id} className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 space-y-3 shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-sky-700">{asm.assessmentType}</span>
                    <h3 className="font-bold text-slate-900 text-sm mt-0.5">{asm.title}</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-black text-emerald-700">{asm.weightPercentage}% Weight</div>
                    <div className="text-[10px] text-slate-500 font-medium">Max Score: {asm.maxScore} pts</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add Class Modal */}
      {showClassModal && canManageAcademicSetup && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-slate-900">Configure Academic Classroom</h2>
              <button onClick={() => setShowClassModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Standard Stage Selector */}
            <div>
              <label className="text-slate-700 font-bold block mb-1.5 text-xs">
                Select Stage / Grade Preset (Daycare, Nursery, KG, Primary 1–6, JHS 1–3)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto p-1.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px]">
                {STANDARD_CLASS_STAGES.map(stage => (
                  <button
                    key={stage.code}
                    type="button"
                    onClick={() => handleApplyClassStagePreset(stage)}
                    className={`p-2 rounded-lg text-left transition-colors cursor-pointer ${
                      classForm.name === stage.name
                        ? 'bg-sky-600 text-white font-bold shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-sky-50'
                    }`}
                  >
                    <div className="font-semibold truncate">{stage.name}</div>
                    <div className="text-[10px] opacity-80">{stage.category}</div>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateClass} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Classroom Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Primary 1 (Basic 1) or JHS 1"
                  value={classForm.name}
                  onChange={e => setClassForm({ ...classForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Grade Level</label>
                  <input
                    type="number"
                    required
                    value={classForm.gradeLevel}
                    onChange={e => setClassForm({ ...classForm, gradeLevel: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Stream / Section</label>
                  <input
                    type="text"
                    placeholder="e.g. Stream A, Gold, Blue"
                    value={classForm.stream}
                    onChange={e => setClassForm({ ...classForm, stream: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Assigned Class Teacher</label>
                <select
                  value={classForm.classTeacherId}
                  onChange={e => setClassForm({ ...classForm, classTeacherId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                >
                  <option value="">-- No Class Teacher Assigned Yet --</option>
                  {staff.map((member: any) => (
                    <option key={member.id} value={member.id}>
                      {member.fullName} ({member.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Room / Hall</label>
                  <input
                    type="text"
                    placeholder="e.g. Block A, Room 101"
                    value={classForm.roomNumber}
                    onChange={e => setClassForm({ ...classForm, roomNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Seating Capacity</label>
                  <input
                    type="number"
                    min={1}
                    value={classForm.capacity}
                    onChange={e => setClassForm({ ...classForm, capacity: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowClassModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-sky px-5 py-2 bg-sky-600 text-white font-black rounded-xl shadow-md cursor-pointer"
                >
                  Create Classroom
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Subject Modal */}
      {showSubjectModal && canManageAcademicSetup && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-slate-900">Configure Curriculum Subject</h2>
              <button onClick={() => setShowSubjectModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Presets */}
            <div>
              <label className="text-slate-700 font-bold block mb-1.5 text-xs">
                Quick Select Standard Subject
              </label>
              <div className="flex flex-wrap gap-1">
                {STANDARD_CURRICULUM_SUBJECTS.map(preset => (
                  <button
                    key={preset.code}
                    type="button"
                    onClick={() => handleApplySubjectPreset(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      subjectForm.code === preset.code
                        ? 'bg-sky-600 text-white border-sky-500 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mathematics, RME, Social Studies, ICT"
                  value={subjectForm.name}
                  onChange={e => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Subject / Syllabus Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MATH, SCI, ENG, RME, BDT, HECON"
                  value={subjectForm.code}
                  onChange={e => setSubjectForm({ ...subjectForm, code: e.target.value.toUpperCase() })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSubjectModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-sky px-5 py-2 bg-sky-600 text-white font-black rounded-xl shadow-md cursor-pointer"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Timetable Modal */}
      {showTimetableModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-slate-900">Schedule Timetable Slot</h2>
              <button onClick={() => setShowTimetableModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTimetableSlot} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Target Classroom</label>
                <select
                  value={timetableForm.classId}
                  onChange={e => setTimetableForm({ ...timetableForm, classId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                >
                  {classes.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Course / Subject</label>
                <select
                  value={timetableForm.subjectId}
                  onChange={e => setTimetableForm({ ...timetableForm, subjectId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                >
                  {subjects.map((s: any) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Course / Subject Teacher</label>
                <select
                  value={timetableForm.teacherId}
                  onChange={e => setTimetableForm({ ...timetableForm, teacherId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                >
                  <option value="">-- Select Subject Teacher --</option>
                  {staff.map((member: any) => (
                    <option key={member.id} value={member.id}>
                      {member.fullName} ({member.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Day of Week</label>
                <select
                  value={timetableForm.dayOfWeek}
                  onChange={e => setTimetableForm({ ...timetableForm, dayOfWeek: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                >
                  <option value="MONDAY">Monday</option>
                  <option value="TUESDAY">Tuesday</option>
                  <option value="WEDNESDAY">Wednesday</option>
                  <option value="THURSDAY">Thursday</option>
                  <option value="FRIDAY">Friday</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={timetableForm.startTime}
                    onChange={e => setTimetableForm({ ...timetableForm, startTime: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={timetableForm.endTime}
                    onChange={e => setTimetableForm({ ...timetableForm, endTime: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Room / Facility</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Block B, Room 204 or ICT Lab"
                  value={timetableForm.room}
                  onChange={e => setTimetableForm({ ...timetableForm, room: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowTimetableModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-sky px-5 py-2 bg-sky-600 text-white font-black rounded-xl shadow-md cursor-pointer"
                >
                  Commit Timetable Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
