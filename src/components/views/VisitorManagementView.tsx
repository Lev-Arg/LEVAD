import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  UserCheck,
  Plus,
  Search,
  CheckCircle2,
  LogOut,
  AlertTriangle,
  Clock,
  Building,
  Shield,
  X,
  CreditCard,
} from 'lucide-react';

export const VisitorManagementView: React.FC = () => {
  const { user } = useAuth();
  const [visitors, setVisitors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [checkInModalTarget, setCheckInModalTarget] = useState<any | null>(null);
  const [badgeNumberInput, setBadgeNumberInput] = useState('');

  const [form, setForm] = useState({
    visitorName: '',
    phone: '',
    nationalIdOrPassport: '',
    representingCompany: '',
    hostPersonId: 'per-arthur-vance',
    purpose: '',
    assignedZone: 'ACADEMIC_MAIN',
    escortRequired: true,
  });

  const loadVisitors = async () => {
    try {
      setLoading(true);
      const res = await api.visitors.getAll();
      setVisitors(res);
    } catch (err) {
      console.error('Failed to load visitors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVisitors();
  }, []);

  const handlePreRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.visitors.create(form);
      setShowModal(false);
      setForm({
        visitorName: '',
        phone: '',
        nationalIdOrPassport: '',
        representingCompany: '',
        hostPersonId: 'per-arthur-vance',
        purpose: '',
        assignedZone: 'ACADEMIC_MAIN',
        escortRequired: true,
      });
      await loadVisitors();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkInModalTarget) return;

    try {
      await api.visitors.checkIn(checkInModalTarget.id, badgeNumberInput);
      setCheckInModalTarget(null);
      setBadgeNumberInput('');
      await loadVisitors();
    } catch (err: any) {
      alert(`Check-in error: ${err.message}`);
    }
  };

  const handleCheckOut = async (id: string) => {
    try {
      await api.visitors.checkOut(id);
      await loadVisitors();
    } catch (err: any) {
      alert(`Check-out error: ${err.message}`);
    }
  };

  const checkedInCount = visitors.filter(v => v.status === 'CHECKED_IN').length;
  const expectedCount = visitors.filter(v => v.status === 'EXPECTED').length;

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">Visitor Management &amp; Passes</h1>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="btn-spill btn-spill-sky flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-xs font-black text-white shadow-md cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Pre-Register Visitor</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-5 rounded-2xl flex items-center justify-between shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
          <div>
            <div className="text-xs text-slate-700 font-bold uppercase tracking-wider">Currently On Campus</div>
            <div className="text-3xl font-black text-slate-950 font-mono mt-1">{checkedInCount}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 shadow-sm">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-5 rounded-2xl flex items-center justify-between shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
          <div>
            <div className="text-xs text-slate-700 font-bold uppercase tracking-wider">Expected Today</div>
            <div className="text-3xl font-black text-sky-800 font-mono mt-1">{expectedCount}</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-800 shadow-sm">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-5 rounded-2xl flex items-center justify-between shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
          <div>
            <div className="text-xs text-slate-700 font-bold uppercase tracking-wider">Safeguarding Escort</div>
            <div className="text-sm font-black text-amber-900 mt-1.5">
              Active across all campus zones
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 shadow-sm">
            <Shield className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Visitors Table */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl overflow-hidden shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/90 flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
            Visitor Register Log ({visitors.length})
          </h2>
          <span className="text-xs text-slate-700 font-bold">Main Gate Security Terminal</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-100 border-b border-slate-200 text-xs font-black text-slate-900 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Visitor &amp; Organization</th>
                <th className="py-3 px-4">Pass / Badge No</th>
                <th className="py-3 px-4">Official Host &amp; Purpose</th>
                <th className="py-3 px-4">Arrival / Departure</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Gate Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visitors.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-black text-slate-950 text-sm">{v.visitorName}</div>
                    <div className="text-xs text-slate-700 font-medium mt-0.5">
                      {v.representingCompany || 'Independent Visitor'} &bull; <span className="font-mono font-semibold">ID: {v.nationalIdOrPassport}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-sky-800">
                    <div className="text-sm">{v.passNumber}</div>
                    {v.badgeNumber && (
                      <div className="text-xs text-emerald-800 font-bold mt-0.5">{v.badgeNumber}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-slate-950 font-bold text-sm">Host: {v.hostName}</div>
                    <div className="text-xs text-slate-700 font-medium line-clamp-1 mt-0.5">{v.purpose}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-800 font-mono text-xs font-medium">
                    {v.actualCheckIn ? (
                      <div className="font-bold text-emerald-800">In: {new Date(v.actualCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    ) : (
                      <div className="font-semibold text-sky-800">Exp: {new Date(v.expectedArrival).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    )}
                    {v.actualCheckOut && (
                      <div className="text-slate-600 font-medium">Out: {new Date(v.actualCheckOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`text-xs font-black px-2.5 py-1 rounded-full font-mono uppercase tracking-wider ${
                      v.status === 'CHECKED_IN'
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : v.status === 'CHECKED_OUT'
                        ? 'bg-slate-200 text-slate-800 border border-slate-300'
                        : 'bg-sky-100 text-sky-900 border border-sky-300'
                    }`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {v.status === 'EXPECTED' && (
                      <button
                        onClick={() => {
                          setCheckInModalTarget(v);
                          setBadgeNumberInput(`BADGE-${Math.floor(10 + Math.random() * 90)}`);
                        }}
                        className="btn-spill btn-spill-emerald px-3.5 py-1.5 bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-sm cursor-pointer"
                      >
                        Check-In Pass
                      </button>
                    )}
                    {v.status === 'CHECKED_IN' && (
                      <button
                        onClick={() => handleCheckOut(v.id)}
                        className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                      >
                        Check-Out
                      </button>
                    )}
                    {v.status === 'CHECKED_OUT' && (
                      <span className="text-xs text-slate-600 font-bold italic">Egress Complete</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Check-In Modal with Badge Issuance */}
      {checkInModalTarget && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl text-slate-900">
            <h3 className="text-base font-black text-slate-900">
              Security Check-In &amp; Badge Issuance
            </h3>
            <p className="text-xs text-slate-600">
              Visitor: <span className="text-slate-900 font-bold">{checkInModalTarget.visitorName}</span> ({checkInModalTarget.representingCompany || 'Official'})
            </p>

            <form onSubmit={handleCheckIn} className="space-y-4 text-sm">
              <div>
                <label className="text-slate-800 font-bold block mb-1">Assigned RFID Physical Badge ID</label>
                <input
                  type="text"
                  required
                  value={badgeNumberInput}
                  onChange={e => setBadgeNumberInput(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-950 focus:outline-none focus:border-sky-500 font-mono font-bold text-sm"
                />
              </div>

              <div className="bg-slate-100 border border-slate-300 p-3.5 rounded-xl text-slate-800 space-y-1.5 text-xs sm:text-sm">
                <div>Host Verified: <span className="text-slate-950 font-bold">{checkInModalTarget.hostName}</span></div>
                <div>Assigned Zone: <span className="text-slate-950 font-mono font-bold">{checkInModalTarget.assignedZone}</span></div>
                <div>Escort Requirement: <span className="text-amber-900 font-black">Active Staff Escort Required</span></div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCheckInModalTarget(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl cursor-pointer text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-emerald px-5 py-2.5 bg-emerald-600 text-white font-black rounded-xl shadow-md cursor-pointer text-sm"
                >
                  Confirm Physical Check-In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pre-Register Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-lg font-black text-slate-950">Pre-Register Official Visitor</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePreRegister} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-800 font-bold block mb-1 text-xs">Visitor Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.visitorName}
                    onChange={e => setForm({ ...form, visitorName: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-950 focus:outline-none focus:border-sky-500 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="text-slate-800 font-bold block mb-1 text-xs">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-950 focus:outline-none focus:border-sky-500 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-800 font-bold block mb-1 text-xs">Government ID / Passport</label>
                  <input
                    type="text"
                    required
                    value={form.nationalIdOrPassport}
                    onChange={e => setForm({ ...form, nationalIdOrPassport: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-950 focus:outline-none focus:border-sky-500 font-mono text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="text-slate-800 font-bold block mb-1 text-xs">Representing Organization</label>
                  <input
                    type="text"
                    value={form.representingCompany}
                    onChange={e => setForm({ ...form, representingCompany: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-950 focus:outline-none focus:border-sky-500 text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-800 font-bold block mb-1 text-xs">Official Purpose of Visit</label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Cambridge Examination moderation inspection"
                  value={form.purpose}
                  onChange={e => setForm({ ...form, purpose: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-950 focus:outline-none focus:border-sky-500 text-sm font-medium"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="escort"
                  checked={form.escortRequired}
                  onChange={e => setForm({ ...form, escortRequired: e.target.checked })}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                />
                <label htmlFor="escort" className="text-slate-800 cursor-pointer font-bold text-xs">
                  Campus Staff Escort Mandatory for this Visitor
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl cursor-pointer text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-sky px-5 py-2.5 bg-sky-600 text-white font-black rounded-xl shadow-md cursor-pointer text-sm"
                >
                  Generate Official Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
