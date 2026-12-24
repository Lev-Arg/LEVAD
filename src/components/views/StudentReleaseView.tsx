import React from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

export const StudentReleaseView: React.FC = () => (
  <section className="mx-auto max-w-3xl rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950 shadow-sm">
    <div className="flex items-start gap-4">
      <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
      <div>
        <h1 className="text-lg font-black">Pupil release is temporarily unavailable</h1>
        <p className="mt-2 text-sm leading-relaxed">
          This release workflow has been disabled because pickup authorization is not yet
          verified by the school backend. Do not use this screen to authorize a pupil&apos;s
          departure. Follow your school&apos;s established in-person safeguarding procedure
          and confirm identity with the responsible school administrator.
        </p>
        <p className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900">
          <ShieldAlert className="h-4 w-4" />
          No release has been recorded by LEVAD
        </p>
      </div>
    </div>
  </section>
);
