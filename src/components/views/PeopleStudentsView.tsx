import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  Users,
  Search,
  Plus,
  Shield,
  Phone,
  Mail,
  UserCheck,
  AlertCircle,
  Bus,
  CheckCircle2,
  Calendar,
  X,
  Heart,
  KeyRound,
} from 'lucide-react';

export const PeopleStudentsView: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [showAdmitModal, setShowAdmitModal] = useState(false);

  // New Student Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    gender: 'MALE',
    dateOfBirth: '2015-05-15',
    currentClassId: '',
    bloodGroup: 'O+',
    allergies: '',
    medicalAlerts: '',
    isBusUser: false,
    guardianName: '',
    guardianPhone: '',
    guardianRelationship: 'LEGAL_GUARDIAN' as const,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [studentsData, classesData] = await Promise.all([
        api.students.getAll(),
        api.academics.getClasses().catch(() => ({ classes: [] })),
      ]);
      setStudents(studentsData);
      setClasses(classesData.classes || []);
      if (classesData.classes?.length > 0 && !formData.currentClassId) {
        setFormData(prev => ({ ...prev, currentClassId: classesData.classes[0].id }));
      }
    } catch (err) {
      console.error('Failed to load students data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdmit) {
      alert('Only school administrators and head teachers can register students.');
      return;
    }

    try {
      await api.students.create({
        ...formData,
        allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()) : [],
      });
      setShowAdmitModal(false);
      setFormData({
        firstName: '',
        lastName: '',
        gender: 'MALE',
        dateOfBirth: '2015-05-15',
        currentClassId: classes[0]?.id || '',
        bloodGroup: 'O+',
        allergies: '',
        medicalAlerts: '',
        isBusUser: false,
        guardianName: '',
        guardianPhone: '',
        guardianRelationship: 'LEGAL_GUARDIAN',
      });
      await loadData();
    } catch (err: any) {
      alert(`Admissions error: ${err.message}`);
    }
  };

  const filtered = students.filter(s => {
    const fullName = `${s.person?.firstName} ${s.person?.lastName}`.toLowerCase();
    const admNo = s.admissionNumber.toLowerCase();
    const className = (s.className || '').toLowerCase();
    const query = search.toLowerCase();
    return fullName.includes(query) || admNo.includes(query) || className.includes(query);
  });

  const canAdmit = user?.role === 'PLATFORM_ADMIN' || user?.role === 'HEAD_TEACHER';

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header bar */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">Pupils &amp; Identity Directory</h1>
        </div>

        {canAdmit && (
          <button
            onClick={() => setShowAdmitModal(true)}
            className="btn-spill btn-spill-sky flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-xs font-black text-white shadow-md cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Admit New Pupil</span>
          </button>
        )}
      </div>

      {/* Filter and search */}
      <div className="flex items-center gap-3 bg-white/85 backdrop-blur-xl border border-white/90 p-3.5 rounded-2xl shadow-[0_4px_20px_rgba(14,116,144,0.04)]">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by student name, admission number, or class..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
        <div className="text-xs text-slate-800 font-bold px-3">
          {filtered.length} of {students.length} Pupils
        </div>
      </div>

      {/* Student Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-12 text-center space-y-3 shadow-sm">
          <Users className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-base font-black text-slate-900">No Pupils Enrolled Yet</h3>
          <p className="text-sm text-slate-700 max-w-sm mx-auto font-medium">
            The pupil registry is unpopulated. Register enrolled students to establish identity and guardian linkages.
          </p>
          {canAdmit && (
            <button
              onClick={() => setShowAdmitModal(true)}
              className="btn-spill btn-spill-sky mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 text-white rounded-xl text-xs font-black shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Admit First Pupil</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((stu) => (
            <div
              key={stu.id}
              onClick={() => setSelectedStudent(stu)}
              className="bg-white/85 backdrop-blur-xl border border-white/90 hover:border-sky-300 rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between shadow-[0_4px_20px_rgba(14,116,144,0.05)] hover:shadow-[0_8px_25px_rgba(14,116,144,0.1)] group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    {stu.person?.photoUrl ? (
                      <img
                        src={stu.person.photoUrl}
                        alt={stu.person?.firstName}
                        className="w-12 h-12 rounded-full object-cover border-2 border-sky-300"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-100 to-blue-200 border-2 border-sky-300 flex items-center justify-center font-black text-sm text-sky-900 shadow-sm">
                        {stu.person?.firstName?.[0] || 'S'}{stu.person?.lastName?.[0] || ''}
                      </div>
                    )}
                    <div>
                      <h3 className="font-black text-slate-950 text-base group-hover:text-sky-700 transition-colors">
                        {stu.person?.firstName} {stu.person?.lastName}
                      </h3>
                      <div className="text-xs text-sky-800 font-mono font-bold mt-0.5">
                        {stu.admissionNumber}
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                    stu.status === 'ACTIVE'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-slate-200 text-slate-800 border border-slate-300'
                  }`}>
                    {stu.status}
                  </span>
                </div>

                <div className="space-y-2 text-xs sm:text-sm text-slate-800 pt-3 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 font-bold">Class:</span>
                    <span className="font-black text-slate-950">{stu.className}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 font-bold">Class Teacher:</span>
                    <span className="text-slate-900 font-semibold">{stu.classTeacherName || 'Not assigned'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 font-bold">Primary Contact:</span>
                    <span className="text-slate-950 font-bold truncate max-w-[160px]">
                      {stu.guardians[0]?.person?.firstName} {stu.guardians[0]?.person?.lastName}
                    </span>
                  </div>
                  {stu.medicalAlerts && (
                    <div className="flex items-center gap-1.5 text-amber-950 text-xs mt-2 bg-amber-100/80 px-2.5 py-1.5 rounded-lg border border-amber-300 font-bold">
                      <Heart className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                      <span className="truncate">{stu.medicalAlerts}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-700 font-bold">
                <span className="flex items-center gap-1.5 text-sky-800 font-bold">
                  <KeyRound className="w-3.5 h-3.5" />
                  {stu.authorizedPickups?.length || 0} Pickups Authorized
                </span>
                {stu.isBusUser && (
                  <span className="flex items-center gap-1 text-slate-800 font-bold">
                    <Bus className="w-3.5 h-3.5 text-sky-700" /> Bus
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Student Profile Drawer / Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl text-slate-900">
            <div className="flex items-start justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-4">
                {selectedStudent.person?.photoUrl ? (
                  <img
                    src={selectedStudent.person.photoUrl}
                    alt={selectedStudent.person?.firstName}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-sky-300 shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-100 to-blue-200 border-2 border-sky-300 flex items-center justify-center font-black text-xl text-sky-900 shadow-sm">
                    {selectedStudent.person?.firstName?.[0] || 'S'}{selectedStudent.person?.lastName?.[0] || ''}
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-black text-slate-950">
                    {selectedStudent.person?.firstName} {selectedStudent.person?.lastName}
                  </h2>
                  <div className="text-xs text-sky-800 font-mono font-black mt-1">
                    Admission No: {selectedStudent.admissionNumber} • {selectedStudent.className}
                  </div>
                  <div className="text-xs text-slate-700 mt-1 font-medium">
                    Class Teacher: <span className="text-slate-950 font-bold">{selectedStudent.classTeacherName || 'Not assigned'}</span>
                  </div>
                  <div className="text-xs text-slate-700 mt-0.5 font-medium">
                    DOB: <span className="text-slate-900 font-bold">{selectedStudent.person?.dateOfBirth}</span> &middot; Blood Group: <span className="font-black text-slate-950">{selectedStudent.bloodGroup}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="text-slate-500 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Medical Alerts */}
            {selectedStudent.medicalAlerts && (
              <div className="bg-amber-100/70 border border-amber-300 rounded-xl p-3.5 flex items-start gap-3">
                <Heart className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-black text-amber-950 uppercase tracking-wider">
                    Medical &amp; Allergy Precautions
                  </div>
                  <div className="text-xs sm:text-sm text-slate-900 font-bold mt-1">
                    {selectedStudent.medicalAlerts}
                  </div>
                  {selectedStudent.allergies?.length > 0 && (
                    <div className="text-xs text-amber-900 font-bold mt-1">
                      Recorded Allergens: {selectedStudent.allergies.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Guardians Section */}
            <div>
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-700" />
                Verified Legal Guardians &amp; Contacts
              </h3>
              <div className="space-y-2">
                {selectedStudent.guardians?.map((g: any, i: number) => (
                  <div key={i} className="bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-xs sm:text-sm flex items-center justify-between shadow-xs">
                    <div>
                      <div className="font-black text-slate-950 text-sm">
                        {g.person?.firstName} {g.person?.lastName} ({g.relationship})
                      </div>
                      <div className="text-slate-700 text-xs font-medium mt-0.5">
                        {g.guardian?.occupation} • {g.guardian?.employer}
                      </div>
                      <div className="text-slate-800 text-xs font-semibold flex items-center gap-3 mt-1.5">
                        <span className="flex items-center gap-1 font-mono"><Phone className="w-3.5 h-3.5 text-sky-700" /> {g.person?.primaryPhone}</span>
                        <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-sky-700" /> {g.person?.primaryEmail}</span>
                      </div>
                    </div>
                    {g.canAuthorizePickup && (
                      <span className="text-xs bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-1 rounded-full font-black">
                        Pickup Authorized
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Authorized Pickups */}
            <div>
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-sky-700" />
                Authorized Pickup Persons (Gate Security Cleared)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedStudent.authorizedPickups?.map((p: any) => (
                  <div key={p.id} className="bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-xs sm:text-sm flex items-center gap-3 shadow-xs">
                    {p.photoUrl ? (
                      <img src={p.photoUrl} alt={p.fullName} className="w-11 h-11 rounded-full object-cover border border-slate-300" />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center font-black text-xs text-amber-900 shrink-0">
                        {p.fullName?.[0] || 'G'}
                      </div>
                    )}
                    <div>
                      <div className="font-black text-slate-950 text-sm">{p.fullName}</div>
                      <div className="text-xs text-slate-700 font-semibold">{p.relationship}</div>
                      <div className="text-xs text-sky-900 font-mono font-black mt-0.5">PIN: {p.verificationPin} • Valid to {p.validUntil}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admit Student Modal */}
      {showAdmitModal && canAdmit && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-black text-slate-900">Admit New Pupil</h2>
              <button onClick={() => setShowAdmitModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={formData.dateOfBirth}
                    onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Assigned Classroom / Stage</label>
                <select
                  value={formData.currentClassId}
                  onChange={e => setFormData({ ...formData, currentClassId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                >
                  <option value="">-- Select Class --</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.stream ? `(${c.stream})` : ''} — Class Teacher: {c.classTeacherName || 'Unassigned'}
                    </option>
                  ))}
                </select>
                {classes.length === 0 && (
                  <p className="text-[11px] text-amber-700 mt-1">
                    No classes configured yet. You can create classrooms (Daycare, Nursery, KG, Primary 1-6, JHS 1-3) in Academics.
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Primary Guardian / Contact
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-700 font-medium block mb-1">Guardian Full Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Mary Mensah"
                      value={formData.guardianName}
                      onChange={e => setFormData({ ...formData, guardianName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-700 font-medium block mb-1">Guardian Phone</label>
                    <input
                      type="tel"
                      placeholder="e.g. +233 24 000 0000"
                      value={formData.guardianPhone}
                      onChange={e => setFormData({ ...formData, guardianPhone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-medium block mb-1">Known Allergies (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Peanuts, Penicillin"
                  value={formData.allergies}
                  onChange={e => setFormData({ ...formData, allergies: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-700 font-medium block mb-1">Medical Alerts / Instructions</label>
                <input
                  type="text"
                  placeholder="e.g. Carries inhaler for mild sports asthma"
                  value={formData.medicalAlerts}
                  onChange={e => setFormData({ ...formData, medicalAlerts: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="busUser"
                  checked={formData.isBusUser}
                  onChange={e => setFormData({ ...formData, isBusUser: e.target.checked })}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                />
                <label htmlFor="busUser" className="text-slate-700 cursor-pointer font-medium">
                  Assign to School Bus Transport Network
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAdmitModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-sky px-5 py-2.5 bg-sky-600 text-white font-black rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Admit &amp; Commit to Registry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
