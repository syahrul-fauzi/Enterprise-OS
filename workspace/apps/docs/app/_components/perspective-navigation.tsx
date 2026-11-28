'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PERSPECTIVES = [
  {
    id: 'architecture',
    href: '/architecture',
    label: 'Architecture',
    description: 'Bagaimana EOS dibangun?',
    color: 'text-sky-400 border-sky-800 bg-sky-950/30',
    activeColor: 'bg-sky-900/50 border-sky-600 text-sky-200'
  },
  {
    id: 'capabilities',
    href: '/capabilities',
    label: 'Capabilities',
    description: 'Apa yang bisa digunakan?',
    color: 'text-violet-400 border-violet-800 bg-violet-950/30',
    activeColor: 'bg-violet-900/50 border-violet-600 text-violet-200'
  },
  {
    id: 'execution',
    href: '/execution',
    label: 'Execution',
    description: 'Bagaimana Work berjalan?',
    color: 'text-emerald-400 border-emerald-800 bg-emerald-950/30',
    activeColor: 'bg-emerald-900/50 border-emerald-600 text-emerald-200'
  },
  {
    id: 'gates',
    href: '/gates',
    label: 'Gates',
    description: 'Bagaimana diatur?',
    color: 'text-amber-400 border-amber-800 bg-amber-950/30',
    activeColor: 'bg-amber-900/50 border-amber-600 text-amber-200'
  }
];

export function PerspectiveNavigation() {
  const pathname = usePathname();

  return (
    <div className="mb-8 p-4 bg-neutral-900/30 border border-neutral-800 rounded-lg">
      <p className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-3">
        Lihat dari Perspektif Lain
      </p>
      <div className="grid sm:grid-cols-2 gap-2">
        {PERSPECTIVES.map((perspective) => {
          const isActive = pathname === perspective.href;
          return (
            <Link
              key={perspective.id}
              href={perspective.href}
              className={`p-3 rounded-md border transition-all ${
                isActive
                  ? perspective.activeColor
                  : `${perspective.color} hover:bg-neutral-800/50`
              }`}
            >
              <p className="font-bold text-sm">{perspective.label}</p>
              <p className="text-xs opacity-80">{perspective.description}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}