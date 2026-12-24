import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { History, ShieldCheck, RefreshCw, Eye, X, Filter } from 'lucide-react';

export const AuditTrailView: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('ALL');

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const data = await api.audit.getAll();
      setLogs(data);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(l => {
    if (filterAction === 'ALL') return true;
    return l.action.toLowerCase().includes(filterAction.toLowerCase());
  });

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-xl border border-white/90 p-6 sm:p-7 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-950 font-sans">School Activity &amp; Audit Trail</h1>
        </div>

        <button
          onClick={fetchLogs}
          className="btn-spill btn-spill-sky flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-600 text-xs sm:text-sm font-black text-white shadow-md cursor-pointer shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Log</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex items-center justify-between bg-white/90 backdrop-blur-xl border border-white/90 p-4 rounded-2xl shadow-[0_4px_20px_rgba(14,116,144,0.04)] text-xs sm:text-sm">
        <div className="flex items-center gap-3">
          <Filter className="w-4.5 h-4.5 text-slate-600" />
          <span className="text-slate-900 font-black">Filter Action:</span>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-sky-500 font-bold cursor-pointer shadow-sm text-xs sm:text-sm"
          >
            <option value="ALL">All Recorded Actions</option>
            <option value="ATTENDANCE">Attendance Operations</option>
            <option value="STUDENT">Student Admissions &amp; Releases</option>
            <option value="VISITOR">Visitor Operations</option>
            <option value="WORKFLOW">Workflow Authorizations</option>
            <option value="SECURITY">Perimeter Security</option>
            <option value="FEE">Fee Collections</option>
          </select>
        </div>
        <div className="text-slate-700 font-mono font-black text-xs sm:text-sm">
          Showing {filteredLogs.length} events
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl overflow-hidden shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-800">
            <thead className="bg-slate-100 border-b border-slate-200 text-xs font-black text-slate-700 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Actor</th>
                <th className="py-3.5 px-4">Resource Target</th>
                <th className="py-3.5 px-4">Correlation ID</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-slate-700 text-xs font-bold font-mono">
                    {new Date(log.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="py-3.5 px-4 font-black text-sky-900 text-xs sm:text-sm">
                    {log.action}
                  </td>
                  <td className="py-3.5 px-4 text-slate-950 font-sans">
                    <span className="font-black">{log.actorName}</span>{' '}
                    <span className="text-xs text-slate-600 font-mono font-bold">({log.actorRole})</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-900 font-semibold">
                    <span className="text-slate-500 font-normal">{log.resourceType}:</span> {log.resourceId}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 text-xs font-mono">
                    {log.correlationId}
                  </td>
                  <td className="py-3.5 px-4 text-right font-sans">
                    <button
                      onClick={() => setSelectedRecord(log)}
                      className="btn-spill btn-spill-sky px-3.5 py-1.5 rounded-xl bg-sky-50 text-sky-900 hover:bg-sky-100 border border-sky-300 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Eye className="w-4 h-4 text-sky-700" /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto p-6 sm:p-7 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-black text-slate-950 font-mono">{selectedRecord.action}</h3>
                <div className="text-xs text-slate-600 font-bold mt-0.5">
                  Event ID: <span className="font-mono font-black text-sky-850">{selectedRecord.id}</span>
                </div>
              </div>
              <button onClick={() => setSelectedRecord(null)} className="text-slate-500 hover:text-slate-900 cursor-pointer p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-600 block font-semibold">Actor:</span>
                  <span className="font-black text-slate-950 text-sm">{selectedRecord.actorName}</span>
                </div>
                <div>
                  <span className="text-slate-600 block font-semibold">Actor Role:</span>
                  <span className="font-mono font-black text-sky-850 text-xs">{selectedRecord.actorRole}</span>
                </div>
                <div>
                  <span className="text-slate-600 block font-semibold">Timestamp:</span>
                  <span className="font-mono text-slate-900 font-bold">{new Date(selectedRecord.timestamp).toISOString()}</span>
                </div>
                <div>
                  <span className="text-slate-600 block font-semibold">Source IP:</span>
                  <span className="font-mono text-slate-900 font-bold">{selectedRecord.ipAddress}</span>
                </div>
              </div>

              {selectedRecord.reason && (
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="text-slate-700 block text-xs font-bold mb-1">Operational Reason:</span>
                  <span className="text-slate-950 font-medium">{selectedRecord.reason}</span>
                </div>
              )}

              {selectedRecord.previousState && (
                <div>
                  <span className="text-slate-800 font-black block mb-1">Previous State</span>
                  <pre className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-mono text-slate-900 font-medium overflow-x-auto">
                    {JSON.stringify(selectedRecord.previousState, null, 2)}
                  </pre>
                </div>
              )}

              {selectedRecord.resultingState && (
                <div>
                  <span className="text-slate-800 font-black block mb-1">Resulting State</span>
                  <pre className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-mono text-emerald-950 font-bold overflow-x-auto">
                    {JSON.stringify(selectedRecord.resultingState, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-3.5 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-xs sm:text-sm font-black text-white rounded-xl cursor-pointer"
              >
                Close Audit Inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
