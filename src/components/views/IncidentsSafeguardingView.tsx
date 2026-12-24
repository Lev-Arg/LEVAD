import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldAlert,
  AlertTriangle,
  Lock,
  Plus,
  ShieldCheck,
  Eye,
  EyeOff,
  User,
  Clock,
  X,
  FileText,
  AlertCircle,
} from 'lucide-react';

export const IncidentsSafeguardingView: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'incidents' | 'safeguarding'>('incidents');
  const [incidents, setIncidents] = useState<any[]>([]);
  const [safeguarding, setSafeguarding] = useState<any[]>([]);
  const [safeguardingForbidden, setSafeguardingForbidden] = useState(false);
  const [loading, setLoading] = useState(true);

  // New incident modal state
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incidentForm, setIncidentForm] = useState({
    title: '',
    category: 'SAFETY',
    severity: 'LOW',
    location: '',
    involvedPersons: '',
    summary: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const incRes = await api.incidents.getAll();
      setIncidents(incRes);

      try {
        const sfgRes = await api.safeguarding.getAll();
        setSafeguarding(sfgRes);
        setSafeguardingForbidden(false);
      } catch (err: any) {
        setSafeguardingForbidden(true);
        setSafeguarding([]);
      }
    } catch (err) {
      console.error('Failed to load incident data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.incidents.create(incidentForm);
      alert('Incident logged and distributed to safety officers.');
      setShowIncidentModal(false);
      setIncidentForm({
        title: '',
        category: 'SAFETY',
        severity: 'LOW',
        location: '',
        involvedPersons: '',
        summary: '',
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
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">Incident Registry &amp; Safeguarding</h1>
        </div>

        {activeTab === 'incidents' && (
          <button
            onClick={() => setShowIncidentModal(true)}
            className="btn-spill btn-spill-rose flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-xs font-black text-white shadow-md cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Report Incident</span>
          </button>
        )}
      </div>

      {/* Segregated Domain Tabs */}
      <div className="flex border-b border-slate-300">
        <button
          onClick={() => setActiveTab('incidents')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'incidents'
              ? 'border-sky-600 text-sky-900 bg-sky-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          General Operational Incidents ({incidents.length})
        </button>
        <button
          onClick={() => setActiveTab('safeguarding')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'safeguarding'
              ? 'border-rose-600 text-rose-900 bg-rose-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <Lock className="w-4 h-4" />
          Designated Safeguarding Vault (Protected Domain)
        </button>
      </div>

      {/* Tab 1: Operational Incidents */}
      {activeTab === 'incidents' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 space-y-3 flex flex-col justify-between shadow-[0_4px_20px_rgba(14,116,144,0.05)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-black text-sky-800">{inc.incidentNumber}</span>
                    <span className={`text-xs font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      inc.severity === 'CRITICAL' || inc.severity === 'HIGH'
                        ? 'bg-rose-100 text-rose-900 border border-rose-300'
                        : inc.severity === 'MEDIUM'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-slate-200 text-slate-800 border border-slate-300'
                    }`}>
                      {inc.severity} Severity
                    </span>
                  </div>

                  <h3 className="font-black text-slate-950 text-base leading-snug">
                    {inc.title}
                  </h3>

                  <p className="text-sm text-slate-700 mt-2 leading-relaxed font-medium">
                    {inc.summary}
                  </p>

                  {inc.actionTaken && (
                    <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm text-slate-800">
                      <span className="font-black text-emerald-800">Remedial Action:</span> {inc.actionTaken}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-700 font-bold">
                  <span>Location: <strong className="text-slate-950">{inc.location}</strong></span>
                  <span className="font-mono">{new Date(inc.occurredAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Restricted Safeguarding Vault */}
      {activeTab === 'safeguarding' && (
        <div className="space-y-4">
          {safeguardingForbidden ? (
            <div className="bg-rose-50 border border-rose-300 rounded-2xl p-8 text-center space-y-3 shadow-sm">
              <Lock className="w-10 h-10 text-rose-700 mx-auto" />
              <h3 className="text-base font-black text-rose-950">
                Access Restricted: Safeguarding Vault
              </h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto font-medium">
                Child safeguarding records are restricted to designated safeguarding officers and leadership.
              </p>
              <div className="text-xs text-slate-800 font-bold">
                Authorized: <span className="text-sky-900 font-mono font-black">PRINCIPAL, COUNSELLOR</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-950 flex items-center gap-2 shadow-xs font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Confidential Safeguarding Session</span>
              </div>

              <div className="space-y-3">
                {safeguarding.map((sfg) => (
                  <div
                    key={sfg.id}
                    className="bg-white/85 backdrop-blur-xl border border-rose-300 rounded-2xl p-5 space-y-3 shadow-[0_4px_20px_rgba(14,116,144,0.05)]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-rose-800">{sfg.caseReference}</span>
                        <span className="text-xs bg-rose-100 text-rose-900 px-2.5 py-0.5 rounded-full font-mono font-black border border-rose-300">
                          {sfg.concernCategory}
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-700">{sfg.status}</span>
                    </div>

                    <h3 className="font-black text-slate-950 text-base">{sfg.title}</h3>
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">{sfg.narrative}</p>

                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1.5 text-xs sm:text-sm">
                      <div className="font-bold text-slate-800">
                        Designated Safeguarding Lead: <strong className="text-slate-950">{sfg.designatedLeadName}</strong>
                      </div>
                      <div className="text-slate-700 font-medium">
                        Statutory Agency Referral: <strong className="text-slate-950">{sfg.externalReferral || 'Internal school counselling oversight'}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Report Incident Modal */}
      {showIncidentModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-slate-900">Report Health &amp; Safety Incident</h2>
              <button onClick={() => setShowIncidentModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateIncident} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Incident Headline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Minor sports field sprain during physical education"
                  value={incidentForm.title}
                  onChange={e => setIncidentForm({ ...incidentForm, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Category</label>
                  <select
                    value={incidentForm.category}
                    onChange={e => setIncidentForm({ ...incidentForm, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                  >
                    <option value="SAFETY">Safety &amp; Facility</option>
                    <option value="BEHAVIOR">Discipline &amp; Conduct</option>
                    <option value="MEDICAL">Medical Emergency</option>
                    <option value="PROPERTY_DAMAGE">Property Damage</option>
                    <option value="SECURITY_BREACH">Security Breach</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-700 font-bold block mb-1">Severity</label>
                  <select
                    value={incidentForm.severity}
                    onChange={e => setIncidentForm({ ...incidentForm, severity: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                  >
                    <option value="LOW">Low (Minor/Resolved)</option>
                    <option value="MEDIUM">Medium (Requires Review)</option>
                    <option value="HIGH">High (Escalate to Leadership)</option>
                    <option value="CRITICAL">Critical (Immediate Response)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Campus Location</label>
                <input
                  type="text"
                  required
                  placeholder="Specify campus location (e.g. Block A, Room 101)"
                  value={incidentForm.location}
                  onChange={e => setIncidentForm({ ...incidentForm, location: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Factual Chronological Summary</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Document specific observed facts, witness statements, and initial immediate response taken..."
                  value={incidentForm.summary}
                  onChange={e => setIncidentForm({ ...incidentForm, summary: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowIncidentModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-rose px-5 py-2 bg-rose-600 text-white font-black rounded-xl shadow-md cursor-pointer"
                >
                  Commit Incident to Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
