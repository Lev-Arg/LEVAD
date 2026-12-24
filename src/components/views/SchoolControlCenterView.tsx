import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  AlertTriangle,
  Users,
  UserCheck,
  CalendarCheck,
  FileCheck,
  Receipt,
  Boxes,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building,
  ShieldAlert,
} from 'lucide-react';

interface ControlCenterProps {
  onNavigate: (view: string) => void;
}

export const SchoolControlCenterView: React.FC<ControlCenterProps> = ({ onNavigate }) => {
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.controlCenter.getSummary();
      setData(res);
    } catch (err) {
      console.error('Failed to load control center summary:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-700 font-semibold">
        <RefreshCw className="w-6 h-6 animate-spin text-sky-600 mr-2" />
        <span className="text-sm">Loading School Dashboard...</span>
      </div>
    );
  }

  const { metrics, exceptions, recentAudit = [], recentVisitors = [] } = data;

  return (
    <div className="space-y-6 text-slate-900">
      {/* Active Alerts */}
      {exceptions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Active Alerts
              </h2>
            </div>
            <span className="text-xs font-bold text-amber-900 font-mono bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full">
              {exceptions.length} Notice{exceptions.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {exceptions.map((ex: any) => (
              <div
                key={ex.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between transition-all backdrop-blur-md shadow-sm ${
                  ex.severity === 'HIGH'
                    ? 'bg-rose-50 border-rose-300 hover:border-rose-400'
                    : 'bg-amber-50 border-amber-300 hover:border-amber-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono ${
                      ex.severity === 'HIGH'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}>
                      {ex.type}
                    </span>
                    <span className="text-xs text-slate-700 font-bold">Resp: {ex.responsible}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-snug mb-3">
                    {ex.message}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (ex.type === 'SECURITY') onNavigate('visitors');
                    else if (ex.type === 'OPERATIONS') onNavigate('procurement');
                    else if (ex.type === 'FINANCE') onNavigate('finance');
                    else if (ex.type === 'GOVERNANCE') onNavigate('workflows');
                    else if (ex.type === 'ACADEMICS') onNavigate('attendance');
                  }}
                  className="btn-spill btn-spill-amber text-xs font-black text-slate-900 flex items-center justify-between pt-2.5 border-t border-slate-200/80 cursor-pointer"
                >
                  <span>Action: {ex.action}</span>
                  <ArrowRight className="w-4 h-4 text-amber-700" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div
          onClick={() => onNavigate('students')}
          className="bg-white/90 backdrop-blur-xl border border-white/90 hover:border-sky-400 p-4 rounded-xl cursor-pointer transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between text-slate-700 text-xs font-bold mb-1">
            <span>Students</span>
            <Users className="w-4 h-4 text-sky-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-950 font-mono">{metrics.totalStudents}</div>
          <div className="text-xs text-emerald-800 mt-1 font-bold">
            {metrics.activeStudents} Active
          </div>
        </div>

        <div
          onClick={() => onNavigate('visitors')}
          className="bg-white/90 backdrop-blur-xl border border-white/90 hover:border-sky-400 p-4 rounded-xl cursor-pointer transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between text-slate-700 text-xs font-bold mb-1">
            <span>Visitors</span>
            <UserCheck className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-950 font-mono">{metrics.checkedInVisitors}</div>
          <div className="text-xs text-slate-600 mt-1 font-medium">
            Expected: {metrics.expectedVisitors ?? '—'}
          </div>
        </div>

        <div
          onClick={() => onNavigate('finance')}
          className="bg-white/90 backdrop-blur-xl border border-white/90 hover:border-sky-400 p-4 rounded-xl cursor-pointer transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between text-slate-700 text-xs font-bold mb-1">
            <span>Overdue Fees</span>
            <Receipt className="w-4 h-4 text-amber-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-700 font-mono">
            GH₵ {metrics.totalOverdueAmount == null ? '—' : metrics.totalOverdueAmount.toLocaleString()}
          </div>
          <div className="text-xs text-slate-600 mt-1 font-medium">
            Pending: {metrics.overdueInvoices ?? '—'}
          </div>
        </div>

        <div
          onClick={() => onNavigate('procurement')}
          className="bg-white/90 backdrop-blur-xl border border-white/90 hover:border-sky-400 p-4 rounded-xl cursor-pointer transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between text-slate-700 text-xs font-bold mb-1">
            <span>Low Stock</span>
            <Boxes className="w-4 h-4 text-rose-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-800 font-mono">{metrics.lowStockItems}</div>
          <div className="text-xs text-rose-700 mt-1 font-medium">
            Items to reorder
          </div>
        </div>

        <div
          onClick={() => onNavigate('incidents')}
          className="bg-white/90 backdrop-blur-xl border border-white/90 hover:border-sky-400 p-4 rounded-xl cursor-pointer transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between text-slate-700 text-xs font-bold mb-1">
            <span>Incidents</span>
            <ShieldAlert className="w-4 h-4 text-sky-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-950 font-mono">{metrics.openIncidents}</div>
          <div className="text-xs text-emerald-800 mt-1 font-bold">
            {metrics.openIncidents > 0 ? 'Requires review' : 'No open incident records'}
          </div>
        </div>

        <div
          onClick={() => onNavigate('compliance')}
          className="bg-white/90 backdrop-blur-xl border border-white/90 hover:border-sky-400 p-4 rounded-xl cursor-pointer transition-all shadow-xs group"
        >
          <div className="flex items-center justify-between text-slate-700 text-xs font-bold mb-1">
            <span>Compliance</span>
            <FileCheck className="w-4 h-4 text-amber-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-700 font-mono">{metrics.expiringCompliance ?? '—'}</div>
          <div className="text-xs text-slate-600 mt-1 font-medium">
            Audited
          </div>
        </div>
      </div>

      {/* Two Column Section: Active Campus Visitors & Recent Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Campus Visitors */}
        <div className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl p-5 sm:p-6 shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-5 h-5 text-emerald-700" />
              <h3 className="text-base sm:text-lg font-black text-slate-950">Active Campus Visitors</h3>
            </div>
            <button
              onClick={() => onNavigate('visitors')}
              className="btn-spill btn-spill-sky text-xs sm:text-sm text-sky-850 hover:text-sky-950 font-black cursor-pointer px-3.5 py-1.5 rounded-xl border border-sky-200 bg-sky-50"
            >
              Visitor Register →
            </button>
          </div>

          <div className="space-y-3">
            {recentVisitors.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-600 font-semibold">
                No external visitors currently signed in on campus.
              </div>
            ) : (
              recentVisitors.map((v: any) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-white border border-slate-200 hover:border-sky-400 transition-all shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <div>
                      <div className="font-black text-sm sm:text-base text-slate-950">{v.visitorName}</div>
                      <div className="text-xs sm:text-sm text-slate-800 font-semibold mt-0.5">
                        {v.purpose} &middot; <span className="font-mono font-black text-sky-900">Badge #{v.badgeNumber || v.passNumber}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-black px-3 py-1 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
                      ON SITE
                    </span>
                    <div className="text-xs text-slate-700 mt-1.5 font-mono font-bold">
                      In: {v.actualCheckIn ? new Date(v.actualCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Signed In'}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Activity & Audit Trail Feed */}
        <div className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl p-5 sm:p-6 shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-sky-700" />
              <h3 className="text-base sm:text-lg font-black text-slate-950">Recent Activity &amp; Operations Log</h3>
            </div>
            <button
              onClick={() => onNavigate('audit')}
              className="btn-spill btn-spill-sky text-xs sm:text-sm text-sky-850 hover:text-sky-950 font-black cursor-pointer px-3.5 py-1.5 rounded-xl border border-sky-200 bg-sky-50"
            >
              Full Activity Log →
            </button>
          </div>

          <div className="space-y-3">
            {recentAudit.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-600 font-semibold">
                No recent activity recorded yet.
              </div>
            ) : (
              recentAudit.slice(0, 5).map((log: any) => (
                <div
                  key={log.id}
                  className="p-4 rounded-xl bg-slate-50 hover:bg-white border border-slate-200 hover:border-sky-400 transition-all shadow-xs"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-sky-950 text-xs sm:text-sm font-black">
                      {log.action}
                    </span>
                    <span className="text-xs text-slate-700 font-mono font-black">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-slate-800 text-xs sm:text-sm font-semibold">
                    User: <span className="font-black text-slate-950">{log.actorName}</span> &middot; <span className="font-bold text-slate-700">{log.actorRole}</span>
                  </div>
                  {log.reason && (
                    <div className="text-xs text-slate-700 mt-1.5 font-medium italic">
                      {log.reason}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
