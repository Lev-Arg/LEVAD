import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  Receipt,
  CreditCard,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  X,
  Building,
  User,
} from 'lucide-react';

export const FeesFinanceView: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [targetInvoice, setTargetInvoice] = useState<any | null>(null);

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'BANK_TRANSFER',
    referenceCode: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.finance.getData();
      setData(res);
    } catch (err) {
      console.error('Failed to load finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetInvoice) return;

    try {
      await api.finance.recordPayment({
        invoiceId: targetInvoice.id,
        amount: parseFloat(paymentForm.amount),
        paymentMethod: paymentForm.paymentMethod,
        referenceCode: paymentForm.referenceCode || `BACS-${Math.floor(100000 + Math.random() * 900000)}`,
      });

      alert('Tuition payment committed. Receipt generated and ledger reconciled.');
      setShowPaymentModal(false);
      setTargetInvoice(null);
      setPaymentForm({ amount: '', paymentMethod: 'BANK_TRANSFER', referenceCode: '' });
      await loadData();
    } catch (err: any) {
      alert(`Payment error: ${err.message}`);
    }
  };

  if (loading || !data) {
    return <div className="text-slate-500 p-12 text-center text-xs font-medium">Loading institutional bursary ledger...</div>;
  }

  const { invoices, payments } = data;

  const totalBilled = invoices.length
    ? invoices.reduce((sum: number, invoice: any) => sum + invoice.totalAmount, 0)
    : null;
  const totalCollected = payments.reduce((sum: number, payment: any) => sum + payment.amount, 0);
  const totalOutstanding = invoices.length
    ? invoices.reduce((sum: number, invoice: any) => sum + invoice.balanceAmount, 0)
    : null;

  const canRecordPayment = ['PLATFORM_ADMIN', 'PRINCIPAL', 'ADMINISTRATOR', 'ACCOUNTANT'].includes(user?.role || '');

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">School Fees &amp; Billing Ledger</h1>
        </div>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-5 rounded-2xl shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
          <div className="text-xs text-slate-700 font-bold uppercase tracking-wider">Total Term Receivables Billed</div>
          <div className="text-3xl font-black text-slate-950 font-mono mt-1">
            {totalBilled == null ? '—' : `GH₵ ${totalBilled.toLocaleString()}`}
          </div>
          <div className="text-xs text-slate-700 mt-1.5 font-bold">No invoice data available</div>
        </div>

        <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-5 rounded-2xl shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
          <div className="text-xs text-slate-700 font-bold uppercase tracking-wider">Total Revenue Collected</div>
          <div className="text-3xl font-black text-emerald-800 font-mono mt-1">GH₵ {totalCollected.toLocaleString()}</div>
          <div className="text-xs text-emerald-800 mt-1.5 font-black">
            {totalBilled == null || totalBilled === 0 ? '—' : `${((totalCollected / totalBilled) * 100).toFixed(1)}% Collection Ratio`}
          </div>
        </div>

        <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-5 rounded-2xl shadow-[0_4px_20px_rgba(14,116,144,0.05)]">
          <div className="text-xs text-slate-700 font-bold uppercase tracking-wider">Outstanding Pupil Arrears</div>
          <div className="text-3xl font-black text-amber-700 font-mono mt-1">
            {totalOutstanding == null ? '—' : `GH₵ ${totalOutstanding.toLocaleString()}`}
          </div>
          <div className="text-xs text-amber-900 mt-1.5 font-bold">No invoice data available</div>
        </div>
      </div>

      {/* Invoices Ledger Table */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl overflow-hidden shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/90 flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
            Student Tuition Account Invoices ({invoices.length})
          </h2>
          <span className="text-xs text-slate-800 font-mono font-black">Currency: GH₵</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="bg-slate-100 border-b border-slate-200 text-xs font-black text-slate-900 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Invoice No</th>
                <th className="py-3 px-4">Pupil &amp; Account</th>
                <th className="py-3 px-4">Total Billed</th>
                <th className="py-3 px-4">Paid</th>
                <th className="py-3 px-4">Balance</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                {canRecordPayment && <th className="py-3 px-4 text-right">Bursary Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={canRecordPayment ? 8 : 7} className="p-6 text-center text-sm text-slate-500">
                    No invoice records are available.
                  </td>
                </tr>
              )}
              {invoices.map((inv: any) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-sky-800 text-sm">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-black text-slate-950 text-sm">
                      {inv.student?.person?.firstName} {inv.student?.person?.lastName}
                    </div>
                    <div className="text-xs text-slate-700 font-mono font-bold">
                      {inv.student?.admissionNumber}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                    GH₵ {inv.totalAmount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-black text-emerald-800 text-sm">
                    GH₵ {inv.paidAmount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-black text-amber-800 text-sm">
                    GH₵ {inv.balanceAmount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-mono text-xs font-bold">
                    {inv.dueDate}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`text-xs font-black px-2.5 py-1 rounded-full font-mono uppercase tracking-wider ${
                      inv.status === 'PAID'
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : inv.status === 'PARTIALLY_PAID'
                        ? 'bg-sky-100 text-sky-900 border border-sky-300'
                        : 'bg-rose-100 text-rose-900 border border-rose-300'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  {canRecordPayment && (
                    <td className="py-3.5 px-4 text-right">
                      {inv.balanceAmount > 0 ? (
                        <button
                          onClick={() => {
                            setTargetInvoice(inv);
                            setPaymentForm({
                              amount: inv.balanceAmount.toString(),
                              paymentMethod: 'BANK_TRANSFER',
                              referenceCode: `BACS-PAY-${Math.floor(1000 + Math.random() * 9000)}`,
                            });
                            setShowPaymentModal(true);
                          }}
                          className="btn-spill btn-spill-sky px-3.5 py-1.5 bg-sky-600 text-white rounded-xl font-bold text-xs shadow-sm cursor-pointer"
                        >
                          Credit Payment
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-800 font-black flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Cleared
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Receipts History */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-5 sm:p-6 shadow-[0_4px_25px_rgba(14,116,144,0.05)]">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3 pb-2 border-b border-slate-200">
          Authoritative Transactions Ledger ({payments.length} Cleared Transactions)
        </h3>
        <div className="space-y-2.5">
          {payments.map((p: any) => (
            <div key={p.id} className="bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-sm flex items-center justify-between shadow-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-emerald-800 text-sm">{p.receiptNumber}</span>
                  {p.reference && <span className="text-slate-500 font-bold">• Ref: <span className="font-mono text-slate-900 font-bold">{p.reference}</span></span>}
                </div>
                <div className="text-slate-700 text-xs mt-0.5 font-medium">
                  Method: <strong className="text-slate-950 font-bold">{p.paymentMethod}</strong> • Recorded: {new Date(p.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-base font-black text-emerald-800">
                  +GH₵ {p.amount.toLocaleString()}
                </div>
                <div className="text-xs text-emerald-700 font-black">Auto-Reconciled</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Credit Payment Modal */}
      {showPaymentModal && targetInvoice && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl border border-white/90 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl text-slate-900">
            <h3 className="text-base font-black text-slate-900">Record Tuition Credit Payment</h3>
            <p className="text-xs text-slate-600">
              For: <span className="text-slate-900 font-bold">{targetInvoice.student?.person?.firstName} {targetInvoice.student?.person?.lastName}</span> ({targetInvoice.invoiceNumber})
            </p>

            <form onSubmit={handleRecordPayment} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Amount to Credit (GH₵)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={paymentForm.amount}
                  onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono text-base font-black"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Payment Method / Channel</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={e => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-medium cursor-pointer"
                >
                  <option value="BANK_TRANSFER">Electronic Bank Transfer (BACS/CHAPS)</option>
                  <option value="CARD">Debit / Credit Card (Stripe Gateway)</option>
                  <option value="MOBILE_MONEY">Mobile Money</option>
                  <option value="CASH_DEPOSIT">Direct Bank Cash Counter Deposit</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Gateway / Bank Reference Code</label>
                <input
                  type="text"
                  required
                  value={paymentForm.referenceCode}
                  onChange={e => setPaymentForm({ ...paymentForm, referenceCode: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white font-mono font-bold"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-spill btn-spill-emerald px-5 py-2 bg-emerald-600 text-white font-black rounded-xl shadow-md cursor-pointer"
                >
                  Issue Receipt &amp; Reconcile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
