import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  PackageCheck,
  QrCode,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building,
  User,
  Search,
} from 'lucide-react';

export const AssetsView: React.FC = () => {
  const { user } = useAuth();
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.assets.getAll();
      setAssets(res);
    } catch (err) {
      console.error('Failed to load assets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = assets.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.assetTag.toLowerCase().includes(search.toLowerCase()) ||
    a.serialNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-xl border border-white/90 p-6 sm:p-7 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-950 font-sans">School Asset Register</h1>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 bg-white/90 backdrop-blur-xl border border-white/90 p-3.5 rounded-2xl shadow-[0_4px_20px_rgba(14,116,144,0.04)]">
        <div className="relative flex-1">
          <Search className="w-4.5 h-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by asset tag, serial number, or device name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-900 placeholder-slate-500 font-medium focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
        <span className="text-xs sm:text-sm text-slate-700 px-3 font-mono font-black">{filtered.length} Tracked Assets</span>
      </div>

      {/* Asset Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {filtered.map((ast) => (
          <div key={ast.id} className="bg-white/90 backdrop-blur-xl border border-white/90 hover:border-sky-300 rounded-2xl p-5 sm:p-6 space-y-4 flex flex-col justify-between shadow-[0_4px_20px_rgba(14,116,144,0.05)] transition-all">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs sm:text-sm font-mono font-black text-sky-800">{ast.assetTag}</span>
                <span className={`text-xs font-black px-3 py-1 rounded-full uppercase font-mono ${
                  ast.condition === 'OPERATIONAL'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-900 border border-amber-300'
                }`}>
                  {ast.condition}
                </span>
              </div>

              <h3 className="font-black text-slate-950 text-base leading-snug">
                {ast.name}
              </h3>

              <div className="text-xs text-slate-700 font-mono font-bold mt-1.5">
                Serial: <span className="text-slate-900">{ast.serialNumber}</span>
              </div>

              <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Campus Location:</span>
                  <span className="text-slate-950 font-bold">{ast.location}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Assigned Custodian:</span>
                  <span className="text-sky-900 font-black">{ast.custodianName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Capital Value:</span>
                  <span className="text-slate-950 font-mono font-black text-base">GH₵ {ast.purchaseCost.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="pt-3.5 border-t border-slate-200 flex items-center justify-between text-xs sm:text-sm text-slate-700">
              <span className="flex items-center gap-1.5 font-mono font-black text-sky-800">
                <QrCode className="w-4 h-4 text-sky-700" /> Tagged
              </span>
              <span className="font-medium">Next Audit: <strong className="text-slate-950 font-mono font-black">{ast.nextAuditDate}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
