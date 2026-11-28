interface DiagramFreshnessProps {
  source: string;
  version: string;
  lastVerified: string;
  status: 'fresh' | 'stale' | 'unknown';
}

export function DiagramFreshness({ source, version, lastVerified, status }: DiagramFreshnessProps) {
  const statusConfig = {
    fresh: {
      label: 'FRESH',
      color: 'text-emerald-400 border-emerald-800 bg-emerald-950/30',
      icon: '✅'
    },
    stale: {
      label: 'STALE',
      color: 'text-amber-400 border-amber-800 bg-amber-950/30',
      icon: '⚠️'
    },
    unknown: {
      label: 'UNKNOWN',
      color: 'text-neutral-400 border-neutral-800 bg-neutral-950/30',
      icon: '❓'
    }
  };

  const config = statusConfig[status];

  return (
    <div className={`p-3 rounded-lg border ${config.color} text-sm mb-6`}>
      <div className="flex items-center gap-2 mb-2">
        <span>{config.icon}</span>
        <span className="font-bold">{config.label}</span>
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
        <span className="text-neutral-500">Source:</span>
        <span className="text-white font-mono">{source}</span>
        <span className="text-neutral-500">Version:</span>
        <span className="text-white font-mono">{version}</span>
        <span className="text-neutral-500">Last verified:</span>
        <span className="text-white font-mono">{lastVerified}</span>
      </div>
    </div>
  );
}