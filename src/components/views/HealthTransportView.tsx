import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  HeartPulse,
  Bus,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Phone,
  User,
  Clock,
  MapPin,
  X,
  ShieldCheck,
} from 'lucide-react';

export const HealthTransportView: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'health' | 'transport'>('health');
  const [clinicVisits, setClinicVisits] = useState<any[]>([]);
  const [transportRoutes, setTransportRoutes] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New clinic visit modal
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitForm, setVisitForm] = useState({
    studentId: '',
    chiefComplaint: '',
    vitalsObserved: 'BP: 110/70, Temp: 36.8C, HR: 74bpm',
    treatmentProvided: '',
    parentContacted: true,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [hlthRes, trpRes, stuRes] = await Promise.all([
        api.health.getAll(),
        api.transport.getAll(),
        api.students.getAll(),
      ]);
      setClinicVisits(hlthRes);
      setTransportRoutes(trpRes);
      setStudents(stuRes);
      if (stuRes.length > 0 && !visitForm.studentId) {
        setVisitForm(prev => ({ ...prev, studentId: stuRes[0].id }));
      }
    } catch (err) {
      console.error('Failed to load health and transport data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.health.recordVisit(visitForm);
      alert('Infirmary clinic log recorded and parents notified.');
      setShowVisitModal(false);
      setVisitForm({
        studentId: students[0]?.id || '',
        chiefComplaint: '',
        vitalsObserved: 'BP: 110/70, Temp: 36.8C, HR: 74bpm',
        treatmentProvided: '',
        parentContacted: true,
      });
      await loadData();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">School Clinic &amp; Transport</h1>
        </div>

        {activeTab === 'health' && (
          <button
            onClick={() => setShowVisitModal(true)}
            className="btn-spill btn-spill-sky flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-xs font-black text-white shadow-md cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Log Infirmary Visit</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-300">
        <button
          onClick={() => setActiveTab('health')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'health'
              ? 'border-sky-600 text-sky-900 bg-sky-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <HeartPulse className="w-4 h-4" />
          Infirmary Clinic Records ({clinicVisits.length})
        </button>
        <button
          onClick={() => setActiveTab('transport')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'transport'
              ? 'border-sky-600 text-sky-900 bg-sky-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <Bus className="w-4 h-4" />
          Transport Routes &amp; Fleet Manifests ({transportRoutes.length})
        </button>
      </div>

      {/* Health Tab */}
      {activeTab === 'health' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {clinicVisits.map((vis) => (
              <div key={vis.id} className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 space-y-3 shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {vis.student?.person?.photoUrl ? (
                      <img
                        src={vis.student.person.photoUrl}
                        alt=""
                        className="w-12 h-12 rounded-full object-cover border-2 border-slate-300"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-teal-200 border-2 border-emerald-300 flex items-center justify-center font-black text-sm text-emerald-900 shadow-sm">
                        {vis.student?.person?.firstName?.[0] || 'P'}
                      </div>
                    )}
                    <div>
                      <h3 className="font-black text-slate-950 text-base">
                        {vis.student?.person?.firstName} {vis.student?.person?.lastName}
                      </h3>
                      <div className="text-xs text-sky-800 font-mono font-bold mt-0.5">
                        {vis.student?.admissionNumber} • {vis.student?.className}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-700 font-mono font-bold">
                    {new Date(vis.visitedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-300 rounded-xl p-3.5 space-y-2 text-xs sm:text-sm">
                  <div>
                    <span className="text-slate-700 font-bold">Chief Complaint:</span>{' '}
                    <span className="text-slate-950 font-bold">{vis.chiefComplaint}</span>
                  </div>
                  <div>
                    <span className="text-slate-700 font-bold">Observed Vitals:</span>{' '}
                    <span className="text-sky-900 font-mono font-black">{vis.vitalsObserved}</span>
                  </div>
                  <div>
                    <span className="text-slate-700 font-bold">Treatment &amp; Care:</span>{' '}
                    <span className="text-emerald-900 font-bold">{vis.treatmentProvided}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-200 font-bold">
                  <span className="text-xs text-emerald-800 font-black flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Parent Notified by SMS/App
                  </span>
                  <span className="text-xs text-slate-700">
                    Nurse: <strong className="text-slate-950">Claire Dubois, RN</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transport Tab */}
      {activeTab === 'transport' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {transportRoutes.map((rt) => (
              <div key={rt.id} className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 space-y-4 shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300 uppercase font-mono">
                      {rt.status}
                    </span>
                    <h3 className="font-black text-slate-950 text-base mt-1">{rt.routeName}</h3>
                  </div>
                  <div className="text-right text-xs">
                    <div className="text-slate-950 font-mono font-black text-sm">{rt.vehicleRegistration}</div>
                    <div className="text-slate-700 text-xs font-bold mt-0.5">Capacity: {rt.capacity} Seats</div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm space-y-1.5 font-medium">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700 font-bold">Assigned Driver:</span>
                    <span className="text-slate-950 font-bold">{rt.driverName} ({rt.driverPhone})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Safety Escort:</span>
                    <span className="text-slate-900 font-semibold">{rt.escortName}</span>
                  </div>
                </div>

                {/* Assigned Students */}
                <div>
                  <div className="text-xs font-bold text-slate-800 mb-2">
                    Passenger Manifest ({rt.students?.length} Assigned Pupils)
                  </div>
                  <div className="space-y-1.5">
                    {rt.students?.map((s: any) => (
                      <div key={s.id} className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-2.5 text-xs flex items-center justify-between">
                        <span className="font-medium text-slate-900">{s.person?.firstName} {s.person?.lastName}</span>
                        <span className="text-[10px] text-sky-700 font-mono font-bold">{s.admissionNumber}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Log Visit Modal */}
      {showVisitModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-slate-900">Log Infirmary Clinic Visit</h2>
              <button onClick={() => setShowVisitModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateVisit} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Select Pupil</label>
                <select
                  value={visitForm.studentId}
                  onChange={e => setVisitForm({ ...visitForm, studentId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.person?.firstName} {s.person?.lastName} ({s.admissionNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Chief Medical Complaint</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dizziness and mild sports knee abrasion"
                  value={visitForm.chiefComplaint}
                  onChange={e => setVisitForm({ ...visitForm, chiefComplaint: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Vitals (BP, Temp, Pulse)</label>
                <input
                  type="text"
                  required
                  value={visitForm.vitalsObserved}
                  onChange={e => setVisitForm({ ...visitForm, vitalsObserved: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Clinical Treatment Provided</label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Cleaned with saline, antiseptic bandage applied, 15 min rest..."
                  value={visitForm.treatmentProvided}
                  onChange={e => setVisitForm({ ...visitForm, treatmentProvided: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowVisitModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-sky px-5 py-2 bg-sky-600 text-white font-black rounded-xl shadow-md cursor-pointer"
                >
                  Commit Clinical Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
