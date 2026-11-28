'use client';

import Link from 'next/link';

const LEARNING_PATHS = [
  {
    id: 'new-contributor',
    role: 'New EOS Contributor',
    description: 'Memahami dasar-dasar EOS sebelum berkontribusi',
    steps: [
      { href: '/architecture', label: 'Pelajari Arsitektur EOS' },
      { href: '/capabilities', label: 'Jelajahi Capabilities yang Tersedia' },
      { href: '/execution', label: 'Pahami Alur Execution' },
      { href: '/gates', label: 'Kenali Governance & Assurance' }
    ],
    color: 'border-sky-800 bg-sky-950/30'
  },
  {
    id: 'agent-engineer',
    role: 'Agent / Skill Engineer',
    description: 'Membangun skill dan agent yang dapat diandalkan',
    steps: [
      { href: '/capabilities', label: 'Pahami Kontrak Capability' },
      { href: '/procedures', label: 'Pelajari Procedure yang Ada' },
      { href: '/execution', label: 'Pahami Alur Work' },
      { href: '/evidence', label: 'Pelajari Bukti Verifikasi' }
    ],
    color: 'border-violet-800 bg-violet-950/30'
  },
  {
    id: 'platform-architect',
    role: 'Platform Architect',
    description: 'Memahami struktur dan batasan sistem secara mendalam',
    steps: [
      { href: '/architecture', label: 'Pelajari Topologi Sistem' },
      { href: '/map', label: 'Lihat Peta Pengetahuan Lengkap' },
      { href: '/gates', label: 'Pahami Batasan Otoritas' },
      { href: '/state', label: 'Periksa Status Sistem Saat Ini' }
    ],
    color: 'border-emerald-800 bg-emerald-950/30'
  },
  {
    id: 'governance-operator',
    role: 'Governance & Assurance Operator',
    description: 'Memastikan execution tetap sesuai kebijakan',
    steps: [
      { href: '/gates', label: 'Pelajari Governance Gates' },
      { href: '/evidence', label: 'Lihat Bukti Assurance' },
      { href: '/execution', label: 'Pahami Alur Persetujuan' },
      { href: '/state', label: 'Pantau Status Assurance' }
    ],
    color: 'border-amber-800 bg-amber-950/30'
  }
];

export function LearningPaths() {
  return (
    <div className="mb-10 p-6 bg-neutral-900/30 border border-neutral-800 rounded-lg">
      <h2 className="text-xl font-bold text-white mb-2">Jalur Pembelajaran</h2>
      <p className="text-neutral-400 text-sm mb-6">Pilih jalur sesuai peran Anda untuk memahami EOS secara bertahap</p>
      
      <div className="grid sm:grid-cols-2 gap-4">
        {LEARNING_PATHS.map((path) => (
          <div key={path.id} className={`p-4 rounded-lg border ${path.color}`}>
            <h3 className="font-bold text-white mb-1">{path.role}</h3>
            <p className="text-sm text-neutral-400 mb-3">{path.description}</p>
            <ol className="space-y-2">
              {path.steps.map((step, index) => (
                <li key={step.href} className="flex items-center gap-2">
                  <span className="text-xs font-mono text-neutral-500 w-6">{index + 1}.</span>
                  <Link href={step.href} className="text-sm text-white hover:text-emerald-300 underline">
                    {step.label}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
}