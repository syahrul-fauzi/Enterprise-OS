'use client';

interface ProvenanceBadgeProps {
  source: string;
  lastVerified?: string;
  verificationStatus?: 'proven' | 'pending' | 'unverified';
}

export function ProvenanceBadge({ source, lastVerified, verificationStatus }: ProvenanceBadgeProps) {
  const statusColors = {
    proven: 'bg-emerald-900/30 border-emerald-800 text-emerald-300',
    pending: 'bg-amber-900/30 border-amber-800 text-amber-300',
    unverified: 'bg-neutral-900/30 border-neutral-800 text-neutral-300'
  };

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${statusColors[verificationStatus || 'unverified']}`}>
      <span className="text-xs font-mono uppercase">Source: {source}</span>
      {lastVerified && <span className="text-xs text-neutral-400">Verified: {lastVerified}</span>}
    </div>
  );
}