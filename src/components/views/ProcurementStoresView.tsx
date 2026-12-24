import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  Boxes,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Package,
  Layers,
  ArrowRightLeft,
  X,
  Clock,
  Send,
} from 'lucide-react';

export const ProcurementStoresView: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'inventory' | 'procurement'>('inventory');
  const [inventory, setInventory] = useState<{ items: any[]; movements: any[] }>({ items: [], movements: [] });
  const [procurements, setProcurements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Issue Stock Modal
  const [stockModalTarget, setStockModalTarget] = useState<any | null>(null);
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockMovementType, setStockMovementType] = useState<'ISSUE' | 'RECEIPT'>('ISSUE');
  const [stockNotes, setStockNotes] = useState('');

  // Requisition Modal
  const [showReqModal, setShowReqModal] = useState(false);
  const [reqForm, setReqForm] = useState({
    title: '',
    departmentId: 'dept-sci',
    estimatedCost: '',
    justification: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [invRes, prcRes] = await Promise.all([
        api.inventory.getData(),
        api.procurement.getAll(),
      ]);
      setInventory(invRes);
      setProcurements(prcRes);
    } catch (err) {
      console.error('Failed to load stores data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStockMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalTarget) return;

    try {
      await api.inventory.recordMovement({
        itemId: stockModalTarget.id,
        movementType: stockMovementType,
        quantity: Number(stockQuantity),
        notes: stockNotes || 'Routine department issue transaction',
      });
      alert('Stock transaction executed and committed to inventory ledger.');
      setStockModalTarget(null);
      setStockNotes('');
      await loadData();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleRaiseRequisition = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.procurement.create({
        ...reqForm,
        estimatedCost: parseFloat(reqForm.estimatedCost),
      });
      alert('Requisition raised and submitted to executive approval pipeline.');
      setShowReqModal(false);
      setReqForm({ title: '', departmentId: 'dept-sci', estimatedCost: '', justification: '' });
      await loadData();
    } catch (err: any) {
      alert(`Requisition error: ${err.message}`);
    }
  };

  if (loading) {
    return <div className="text-slate-500 p-12 text-center text-xs font-medium">Loading inventory stores register...</div>;
  }

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">Procurement &amp; School Stores</h1>
        </div>

        <button
          onClick={() => setShowReqModal(true)}
          className="btn-spill btn-spill-sky flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-xs font-black text-white shadow-md cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Raise Purchase Requisition</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-300">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'inventory'
              ? 'border-sky-600 text-sky-900 bg-sky-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <Boxes className="w-4 h-4" />
          Stores Catalog &amp; Physical Stock ({inventory.items.length})
        </button>
        <button
          onClick={() => setActiveTab('procurement')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'procurement'
              ? 'border-sky-600 text-sky-900 bg-sky-50/70 font-black'
              : 'border-transparent text-slate-700 hover:text-slate-950'
          }`}
        >
          <Package className="w-4 h-4" />
          Requisitions &amp; Purchase Orders ({procurements.length})
        </button>
      </div>

      {/* Stores Catalog Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {inventory.items.map((item) => {
              const isLow = item.currentStock <= item.minThreshold;

              return (
                <div
                  key={item.id}
                  className={`bg-white/85 backdrop-blur-xl border rounded-2xl p-5 flex flex-col justify-between transition-all shadow-[0_4px_20px_rgba(14,116,144,0.05)] ${
                    isLow ? 'border-rose-300 bg-rose-50/40' : 'border-white/90 hover:border-sky-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-black text-sky-800">{item.itemCode}</span>
                      <span className={`text-xs font-black px-2.5 py-0.5 rounded-full font-mono uppercase ${
                        isLow ? 'bg-rose-100 text-rose-900 border border-rose-300' : 'bg-slate-200 text-slate-800 border border-slate-300'
                      }`}>
                        {item.category}
                      </span>
                    </div>

                    <h3 className="font-black text-slate-950 text-base leading-snug">
                      {item.name}
                    </h3>

                    <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-300 space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-700 font-bold">Available Stock:</span>
                        <span className={`font-black text-base font-mono ${isLow ? 'text-rose-800' : 'text-emerald-800'}`}>
                          {item.currentStock} {item.unit}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 font-medium">Safety Threshold:</span>
                        <span className="text-slate-900 font-mono font-bold">{item.minThreshold} {item.unit}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 font-medium">Location Bin:</span>
                        <span className="text-slate-900 font-bold truncate max-w-[140px]">{item.locationBin}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-700 font-mono font-bold">Unit: GH₵ {item.unitCost}</span>
                    <button
                      onClick={() => {
                        setStockModalTarget(item);
                        setStockQuantity(1);
                        setStockMovementType('ISSUE');
                      }}
                      className="btn-spill btn-spill-sky px-3.5 py-1.5 bg-sky-600 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                    >
                      Issue / Receive
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Movements History */}
          <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 sm:p-6 shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3 pb-2 border-b border-slate-200">
              Immutable Stock Movement Ledger ({inventory.movements.length})
            </h3>
            <div className="space-y-2.5">
              {inventory.movements.map((mov: any) => (
                <div key={mov.id} className="bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-xs sm:text-sm flex items-center justify-between shadow-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-black px-2.5 py-0.5 rounded-full text-xs uppercase font-mono ${
                        mov.movementType === 'RECEIPT' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300'
                      }`}>
                        {mov.movementType}
                      </span>
                      <span className="font-black text-slate-950">Qty: {mov.quantity}</span>
                      <span className="text-slate-700 font-medium">• Prev: {mov.previousStock} → Result: {mov.resultingStock}</span>
                    </div>
                    <div className="text-slate-800 text-xs mt-1 font-medium">
                      Notes: {mov.notes}
                    </div>
                  </div>
                  <div className="text-slate-600 text-xs font-mono font-bold">
                    {new Date(mov.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Procurement Tab */}
      {activeTab === 'procurement' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {procurements.map((prc) => (
              <div key={prc.id} className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 space-y-3 shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-sky-800">{prc.requisitionNumber}</span>
                  <span className={`text-xs font-black px-2.5 py-0.5 rounded-full font-mono uppercase ${
                    prc.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}>
                    {prc.status}
                  </span>
                </div>

                <h3 className="font-black text-slate-950 text-base">{prc.title}</h3>
                <p className="text-sm text-slate-700 leading-relaxed font-medium">{prc.justification}</p>

                <div className="p-3.5 bg-slate-50 border border-slate-300 rounded-xl flex items-center justify-between text-xs sm:text-sm">
                  <div>
                    <span className="text-slate-700 font-semibold">Estimated Cost:</span>
                    <span className="text-emerald-800 font-black ml-1.5 font-mono">GH₵ {prc.estimatedCost.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-slate-700 font-mono">
                    Approval Tier: <span className="text-sky-900 font-black">{prc.thresholdLevel}</span>
                  </div>
                </div>

                {prc.poNumber && (
                  <div className="text-xs text-emerald-800 font-mono font-black">
                    Purchase Order Issued: <strong>{prc.poNumber}</strong>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stock Issue Modal */}
      {stockModalTarget && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl text-slate-900">
            <h3 className="text-base font-black text-slate-900">Execute Physical Stock Transaction</h3>
            <p className="text-xs text-slate-600">
              Item: <span className="text-slate-900 font-bold">{stockModalTarget.name}</span> ({stockModalTarget.itemCode})
            </p>

            <form onSubmit={handleStockMovement} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Transaction Type</label>
                <select
                  value={stockMovementType}
                  onChange={e => setStockMovementType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                >
                  <option value="ISSUE">Issue to Department (Deduct Stock)</option>
                  <option value="RECEIPT">Stock Delivery Receipt (Add Stock)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Quantity ({stockModalTarget.unit})</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={stockQuantity}
                  onChange={e => setStockQuantity(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Authorization Reference / Purpose</label>
                <input
                  type="text"
                  required
                  placeholder="Operational purpose / authorization reference..."
                  value={stockNotes}
                  onChange={e => setStockNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setStockModalTarget(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-sky px-5 py-2 bg-sky-600 text-white font-black rounded-xl shadow-md cursor-pointer"
                >
                  Commit Ledger Movement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Raise Requisition Modal */}
      {showReqModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-black text-slate-900">Raise Store Purchase Requisition</h2>
              <button onClick={() => setShowReqModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRaiseRequisition} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Requisition Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Science Laboratory Reagents & Beakers Refill"
                  value={reqForm.title}
                  onChange={e => setReqForm({ ...reqForm, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Department</label>
                  <select
                    value={reqForm.departmentId}
                    onChange={e => setReqForm({ ...reqForm, departmentId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                  >
                    <option value="dept-sci">Science &amp; ICT Department</option>
                    <option value="dept-pri">Primary Education Section</option>
                    <option value="dept-fac">Estates &amp; Facilities</option>
                    <option value="dept-med">Campus Infirmary</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-700 font-bold block mb-1">Estimated Budget (GH₵)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 1500"
                    value={reqForm.estimatedCost}
                    onChange={e => setReqForm({ ...reqForm, estimatedCost: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Pedagogical / Operational Justification</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explain why this purchase is essential for term learning outcomes or campus safety..."
                  value={reqForm.justification}
                  onChange={e => setReqForm({ ...reqForm, justification: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowReqModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-sky px-5 py-2 bg-sky-600 text-white font-black rounded-xl shadow-md cursor-pointer"
                >
                  Submit Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
