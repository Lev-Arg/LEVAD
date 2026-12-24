import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  FileCheck,
  Shield,
  Clock,
  AlertTriangle,
  Archive,
  Lock,
  FileText,
  CheckCircle2,
  Building,
} from 'lucide-react';

export const ComplianceGovernanceView: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<{ obligations: any[]; retentionPolicies: any[] } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.compliance.getData();
      setData(res);
    } catch (err) {
      console.error('Failed to load compliance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading || !data) {
    return <div className="text-slate-500 p-12 text-center text-xs font-medium">Loading statutory compliance registers...</div>;
  }

  const { obligations, retentionPolicies } = data;

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-xl border border-white/90 p-6 sm:p-7 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-950 font-sans">Compliance &amp; Record Retention</h1>
        </div>
      </div>

      {/* Statutory Obligations Registry */}
      <div>
        <h2 className="text-sm font-black text-slate-950 uppercase tracking-wider mb-3.5 flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-sky-700" />
          Statutory Regulatory Obligations Register ({obligations.length})
        </h2>

        <div className="space-y-3.5">
          {obligations.map((ob: any) => (
            <div
              key={ob.id}
              className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl p-5 sm:p-6 space-y-3.5 shadow-[0_4px_20px_rgba(14,116,144,0.05)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs sm:text-sm font-mono font-black text-sky-850">{ob.category}</span>
                    <span className="text-xs sm:text-sm text-slate-700 font-semibold">• Authority: <strong className="text-slate-950 font-bold">{ob.regulatoryAuthority}</strong></span>
                  </div>
                  <h3 className="font-black text-slate-950 text-base mt-1">{ob.title}</h3>
                </div>

                <span className={`text-xs font-black px-3 py-1 rounded-full uppercase font-mono tracking-wider ${
                  ob.status === 'COMPLIANT'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : ob.status === 'EXPIRING'
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}>
                  {ob.status}
                </span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-600 font-semibold">Responsible Officer:</span>{' '}
                  <span className="text-slate-950 font-bold">{ob.responsibleOfficerName}</span>
                </div>
                <div>
                  <span className="text-slate-600 font-semibold">Statutory Due Date:</span>{' '}
                  <span className="text-amber-800 font-mono font-black text-sm">{ob.dueDate}</span>
                </div>
                <div>
                  <span className="text-slate-600 font-semibold">Verified Evidence:</span>{' '}
                  <span className="text-sky-850 font-mono font-black underline">{ob.evidenceDocument}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Record Retention Policies */}
      <div>
        <h2 className="text-sm font-black text-slate-950 uppercase tracking-wider mb-3.5 flex items-center gap-2">
          <Archive className="w-5 h-5 text-sky-700" />
          Institutional Record Retention &amp; Legal Hold Matrix
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {retentionPolicies.map((rp: any) => (
            <div key={rp.id} className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl p-5 sm:p-6 space-y-3.5 shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-black px-3 py-1 rounded-full uppercase font-mono tracking-wider ${
                  rp.dispositionAction === 'LEGAL_HOLD'
                    ? 'bg-rose-100 text-rose-800 border border-rose-300'
                    : 'bg-slate-100 text-slate-800 border border-slate-300'
                }`}>
                  {rp.dispositionAction}
                </span>
                <span className="text-xs sm:text-sm text-slate-700 font-mono font-bold">
                  {rp.activeRecordCount} Records Active
                </span>
              </div>

              <h3 className="font-black text-slate-950 text-base">{rp.category}</h3>
              <p className="text-xs sm:text-sm text-slate-700 font-medium">
                Statutory Basis: <strong className="text-slate-950 font-bold">{rp.legalBasis}</strong>
              </p>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs sm:text-sm">
                <span className="text-slate-600 font-semibold">Statutory Retention:</span>
                <span className="text-sky-850 font-black font-mono text-base">
                  {rp.retentionYears} Years
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
