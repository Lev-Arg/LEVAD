import React, { useState } from 'react';
import { Bell, GraduationCap, Receipt, ShieldCheck } from 'lucide-react';
import { ParentAttendancePanel } from './ParentAttendancePanel';

interface ParentPortalViewProps {
  initialTab?: 'safeguard' | 'academics' | 'financials' | 'messages';
}

type ParentTab = NonNullable<ParentPortalViewProps['initialTab']>;

const tabs: Array<{ id: ParentTab; label: string; icon: typeof ShieldCheck }> = [
  { id: 'safeguard', label: 'Attendance', icon: ShieldCheck },
  { id: 'academics', label: 'Academics', icon: GraduationCap },
  { id: 'financials', label: 'Fees', icon: Receipt },
  { id: 'messages', label: 'Messages', icon: Bell },
];

export const ParentPortalView: React.FC<ParentPortalViewProps> = ({ initialTab = 'safeguard' }) => {
  const [activeTab, setActiveTab] = useState<ParentTab>(initialTab);

  return (
    <div className="flex-1 space-y-6 overflow-y-auto p-6 lg:p-8">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-950">Parent &amp; Guardian Portal</h1>
        <p className="mt-2 text-sm text-slate-600">
          Only attendance linked to your verified school membership is currently available.
          Other parent records remain disabled until secure, school-scoped backend workflows are ready.
        </p>
      </header>

      <nav aria-label="Parent portal sections" className="flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            aria-current={activeTab === id ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
              activeTab === id ? 'bg-sky-700 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>

      {activeTab === 'safeguard' ? (
        <ParentAttendancePanel />
      ) : (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
          This section is unavailable until school-scoped backend access and the corresponding
          workflow are implemented. No private school records are loaded here.
        </section>
      )}
    </div>
  );
};
