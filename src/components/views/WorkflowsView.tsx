import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  GitPullRequest,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Shield,
  MessageSquare,
  X,
  Send,
  Building,
} from 'lucide-react';

export const WorkflowsView: React.FC = () => {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWf, setSelectedWf] = useState<any | null>(null);
  const [actionComments, setActionComments] = useState('');
  const [resolving, setResolving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.workflows.getAll();
      setWorkflows(res);
    } catch (err) {
      console.error('Failed to load workflows:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (action: 'APPROVE' | 'REJECT') => {
    if (!selectedWf) return;

    try {
      setResolving(true);
      await api.workflows.resolve(selectedWf.id, action, actionComments);
      alert(`Workflow request marked as ${action}D.`);
      setSelectedWf(null);
      setActionComments('');
      await loadData();
    } catch (err: any) {
      alert(`Workflow error: ${err.message}`);
    } finally {
      setResolving(false);
    }
  };

  const pendingList = workflows.filter(w => w.status === 'PENDING');
  const historyList = workflows.filter(w => w.status !== 'PENDING');

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">Approval Workflows &amp; Executive Inbox</h1>
        </div>

        <div className="flex items-center gap-2 text-xs bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl text-amber-900 shadow-sm shrink-0">
          <Clock className="w-4 h-4 text-amber-600" />
          <span>Active Pending Requisitions: <strong className="text-slate-900">{pendingList.length}</strong></span>
        </div>
      </div>

      {/* Pending Workflows List */}
      <div>
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3">
          Awaiting Your Authorization ({pendingList.length})
        </h2>

        {pendingList.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-700 bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl shadow-sm font-bold">
            All institutional workflow queues are currently cleared.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingList.map((wf) => (
              <div
                key={wf.id}
                onClick={() => setSelectedWf(wf)}
                className="bg-white/85 backdrop-blur-xl border border-white/90 hover:border-sky-300 rounded-2xl p-5 cursor-pointer transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_4px_20px_rgba(14,116,144,0.05)] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300 font-mono">
                      {wf.workflowType}
                    </span>
                    <span className="text-xs text-slate-700 font-mono font-bold">
                      Step {wf.currentStep} of {wf.totalSteps}
                    </span>
                  </div>
                  <h3 className="font-black text-slate-950 text-base">{wf.title}</h3>
                  <div className="text-xs sm:text-sm text-slate-700 mt-1 flex items-center gap-3">
                    <span>Initiated by: <strong className="text-slate-950 font-bold">{wf.initiatorName}</strong> ({wf.initiatorRole})</span>
                    <span>•</span>
                    <span>Required Role: <strong className="text-sky-900 font-mono font-black">{wf.requiredRole}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedWf(wf);
                    }}
                    className="btn-spill btn-spill-sky px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                  >
                    Review &amp; Sign-Off
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resolved History */}
      <div>
        <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3">
          Resolved Approvals Ledger ({historyList.length})
        </h2>
        <div className="space-y-2.5">
          {historyList.map((wf) => (
            <div key={wf.id} className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-4 text-xs sm:text-sm flex items-center justify-between shadow-xs">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-black px-2.5 py-0.5 rounded-full font-mono uppercase ${
                    wf.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-rose-100 text-rose-900 border border-rose-300'
                  }`}>
                    {wf.status}
                  </span>
                  <span className="font-black text-slate-950 text-sm">{wf.title}</span>
                </div>
                <div className="text-slate-700 text-xs font-medium">
                  Initiated by <strong className="text-slate-900">{wf.initiatorName}</strong> &bull; Last updated {new Date(wf.updatedAt).toLocaleString()}
                </div>
              </div>
              <div className="text-slate-800 font-mono text-xs font-black">
                {wf.workflowType}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Review Modal */}
      {selectedWf && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-lg font-black text-slate-950">Executive Approval Review</h2>
              <button onClick={() => setSelectedWf(null)} className="text-slate-500 hover:text-slate-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-sm">
              <div className="text-xs text-sky-900 font-mono font-black">{selectedWf.workflowType}</div>
              <h3 className="text-base font-black text-slate-950">{selectedWf.title}</h3>
              <p className="text-slate-800 text-xs">
                Initiated by: <span className="font-black text-slate-950">{selectedWf.initiatorName}</span> ({selectedWf.initiatorRole})
              </p>
            </div>

            {/* Workflow Step History */}
            <div className="bg-slate-50 border border-slate-300 rounded-xl p-3.5 space-y-2">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Auditable Decision History
              </div>
              {selectedWf.history?.map((h: any, idx: number) => (
                <div key={idx} className="text-xs text-slate-800 border-l-2 border-sky-500 pl-2.5 py-1">
                  <div className="font-black text-slate-950">{h.actorName} ({h.action})</div>
                  {h.comments && <div className="text-xs text-slate-700 mt-0.5 font-medium">"{h.comments}"</div>}
                  <div className="text-xs text-slate-500 mt-0.5 font-mono">{new Date(h.timestamp).toLocaleString()}</div>
                </div>
              ))}
            </div>

            {/* Comment Area */}
            <div>
              <label className="text-slate-800 text-xs font-bold block mb-1">
                Executive Action Comments &amp; Justification
              </label>
              <textarea
                rows={2}
                placeholder="State auditable endorsement or refusal comments..."
                value={actionComments}
                onChange={e => setActionComments(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-sm text-slate-950 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedWf(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl cursor-pointer text-sm"
              >
                Close
              </button>
              <button
                type="button"
                disabled={resolving}
                onClick={() => handleAction('REJECT')}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold border border-rose-300 rounded-xl transition-colors cursor-pointer text-sm"
              >
                Reject Request
              </button>
              <button
                type="button"
                disabled={resolving}
                onClick={() => handleAction('APPROVE')}
                className="btn-spill btn-spill-emerald px-5 py-2.5 bg-emerald-600 text-white font-black rounded-xl shadow-md cursor-pointer text-sm"
              >
                {resolving ? 'Signing...' : 'Authorize & Sign-Off'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
