import React from 'react';

interface StatusBadgeProps {
  status: string;
  type?: 'status' | 'priority' | 'role' | 'tier';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'status' }) => {
  const normalized = status.toLowerCase();

  // Clean unboxed metadata with subtle dot or typographic marker (zero-pill discipline)
  let dotColor = 'bg-slate-400';
  let textColor = 'text-slate-300';

  if (['active', 'closed_won', 'accepted', 'approved', 'implemented', 'active_engagement', 'tier_1_enterprise'].includes(normalized)) {
    dotColor = 'bg-emerald-400';
    textColor = 'text-emerald-300';
  } else if (['in_progress', 'under_assessment', 'proposal', 'negotiation', 'discovery', 'planning', 'beta_pilot', 'tier_2_growth'].includes(normalized)) {
    dotColor = 'bg-sky-400';
    textColor = 'text-sky-300';
  } else if (['pending', 'draft', 'internal_review', 'submitted', 'partially_implemented', 'tier_3_standard', 'medium'].includes(normalized)) {
    dotColor = 'bg-amber-400';
    textColor = 'text-amber-300';
  } else if (['closed_lost', 'rejected', 'blocked', 'critical', 'high', 'suspended', 'expired'].includes(normalized)) {
    dotColor = 'bg-rose-400';
    textColor = 'text-rose-300';
  }

  const formatText = (text: string) => {
    return text
      .split('_')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium tracking-tight ${textColor} whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor} shrink-0`} aria-hidden="true" />
      <span>{formatText(status)}</span>
    </span>
  );
};
