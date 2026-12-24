import React, { useState, useEffect } from 'react';
import {
  Bell,
  Mail,
  Send,
  Plus,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Users,
  Smartphone,
  ShieldCheck,
  Calendar,
  X
} from 'lucide-react';
import { api } from '../../lib/api';

export const SchoolMessagesView: React.FC = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [form, setForm] = useState({
    title: '',
    content: '',
    priority: 'IMPORTANT' as 'URGENT' | 'IMPORTANT' | 'GENERAL',
    category: 'PTA' as 'PTA' | 'ACADEMIC' | 'HEALTH' | 'FINANCE' | 'EVENT' | 'SECURITY',
    targetAudience: 'ALL_PARENTS' as 'ALL_PARENTS' | 'CLASS_SPECIFIC' | 'ALL_STAFF' | 'WHOLE_SCHOOL',
  });

  const loadMessages = async () => {
    setLoading(true);
    try {
      const data = await api.messages.getAll({
        category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
      });
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [categoryFilter]);

  const handleCreateMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.messages.create(form);
      setForm({
        title: '',
        content: '',
        priority: 'IMPORTANT',
        category: 'PTA',
        targetAudience: 'ALL_PARENTS',
      });
      setShowComposeModal(false);
      await loadMessages();
    } catch (err: any) {
      alert(err.message || 'Failed to dispatch message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header Banner */}
      <div className="bg-white/85 backdrop-blur-xl border border-white/90 p-6 rounded-2xl shadow-[0_4px_25px_rgba(14,116,144,0.05)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 shadow-sm shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-sans">School Notices &amp; Circulars</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowComposeModal(true)}
            className="btn-spill btn-spill-amber px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-md cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Compose Circular</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-1">
        <span className="text-xs font-black text-slate-800 uppercase tracking-wider mr-2">Filter Category:</span>
        {['ALL', 'PTA', 'ACADEMIC', 'FINANCE', 'HEALTH', 'SECURITY', 'EVENT'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`btn-spill px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              categoryFilter === cat
                ? 'bg-amber-500 text-slate-950 shadow-sm border border-amber-400 ring-2 ring-amber-400/20'
                : 'bg-white border border-slate-300 text-slate-800 hover:text-slate-950 hover:border-slate-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-slate-700 text-sm font-bold">Loading circulars...</div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12 text-slate-600 text-sm font-bold">No school circulars found for this category.</div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-white/85 backdrop-blur-xl border border-white/90 rounded-2xl p-6 shadow-[0_4px_20px_rgba(14,116,144,0.05)] space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                    msg.priority === 'URGENT'
                      ? 'bg-rose-100 text-rose-900 border border-rose-300'
                      : msg.priority === 'IMPORTANT'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-sky-100 text-sky-900 border border-sky-300'
                  }`}>
                    {msg.priority}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-100 text-slate-800 border border-slate-300">
                    Category: {msg.category}
                  </span>
                  <span className="text-xs text-slate-700 font-bold">
                    Target: <strong className="text-slate-950 font-black">{msg.targetAudience}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-700 font-bold">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {new Date(msg.createdAt).toLocaleDateString()} at {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-800 font-mono font-black">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
                    SMS Dispatched
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-black text-slate-950">{msg.title}</h3>
                <p className="text-sm text-slate-800 leading-relaxed mt-2 whitespace-pre-line font-medium">
                  {msg.content}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-700 font-semibold">
                <div className="flex items-center gap-2">
                  <span className="text-slate-600 font-bold">Sign-off:</span>
                  <span className="text-slate-950 font-black text-sm">{msg.senderName}</span>
                  <span className="text-xs text-amber-900 font-mono font-bold">({msg.senderRole})</span>
                </div>
                <div className="text-xs text-slate-700 font-medium">
                  Parent Read Receipts: <span className="font-mono font-black text-emerald-800 text-sm">{msg.readByGuardianIds?.length || 0}</span> confirmed opened
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Compose Modal */}
      {showComposeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="relative w-full max-w-xl bg-white border border-amber-500/40 rounded-2xl shadow-2xl p-6 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-600" />
                <span>Publish Official School Circular</span>
              </h3>
              <button
                onClick={() => setShowComposeModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMessage} className="space-y-4 pt-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Circular Headline / Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mandatory End of Term PTA General Assembly & Academic Report Day"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:border-amber-500 focus:bg-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:border-amber-500 focus:bg-white outline-none font-semibold cursor-pointer"
                  >
                    <option value="GENERAL">General Notice</option>
                    <option value="IMPORTANT">Important (Amber)</option>
                    <option value="URGENT">Urgent Alert (Red)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:border-amber-500 focus:bg-white outline-none font-semibold cursor-pointer"
                  >
                    <option value="PTA">PTA &amp; Parents</option>
                    <option value="ACADEMIC">Academic / Exams</option>
                    <option value="FINANCE">School Fees / Accounts</option>
                    <option value="HEALTH">Health &amp; Sanitary</option>
                    <option value="SECURITY">Campus Safeguarding</option>
                    <option value="EVENT">Sports &amp; Extracurricular</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Audience</label>
                  <select
                    value={form.targetAudience}
                    onChange={(e) => setForm({ ...form, targetAudience: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:border-amber-500 focus:bg-white outline-none font-semibold cursor-pointer"
                  >
                    <option value="ALL_PARENTS">All Registered Guardians</option>
                    <option value="WHOLE_SCHOOL">Whole School Community</option>
                    <option value="ALL_STAFF">Staff &amp; Teachers Only</option>
                    <option value="CLASS_SPECIFIC">Specific class</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Notice Body Content</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter the full official statement to be broadcasted to guardian portal and dispatch via SMS gateway..."
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:border-amber-500 focus:bg-white outline-none font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowComposeModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-spill btn-spill-amber px-5 py-2.5 bg-amber-500 text-slate-950 font-black rounded-xl uppercase tracking-wider cursor-pointer shadow-md"
                >
                  {submitting ? 'Broadcasting...' : 'Broadcast Notice & Dispatch SMS'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
