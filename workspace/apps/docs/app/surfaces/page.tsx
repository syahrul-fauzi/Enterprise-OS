'use client';

import { useState } from 'react';
import { getSurfacesData } from "../_lib/registry-client";
import { StatusBadge } from "../_components/status-badge";
import { Section, SectionCard } from "../_components/section";
import { PageHeader } from "../_components/navigation";
import { DataSourceBadge } from "../_components/data-source-badge";
import Link from "next/link";

export default function SurfacesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const sf = getSurfacesData();
  const { dataSource } = sf;
  const sharedIdentityPlan = sf.sharedIdentityPlan || 'N/A';
  const allSurfaces = sf.surfaces || [];
  const filteredSurfaces = allSurfaces.filter((s: any) => 
    (s.id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        kicker="Know · Surfaces"
        title="Experience Surfaces — WORK (Eksekusi) + KNOW (Deskripsi Diri)"
        subtitle="Dua sisi yang memanggil procedure SAMA. Surface = pure presentation renderer. Zero business logic."
      />

      <DataSourceBadge dataSource={dataSource} />

      <Section eyebrow="Future Contract" title="Shared Execution Identity Plan (FUTURE GATE)">
        <SectionCard className="border-amber-900/50 bg-amber-950/10">
          <p className="text-sm text-neutral-200 leading-relaxed">
            {sharedIdentityPlan}
          </p>
          <p className="text-xs text-amber-300/80 mt-2">
            Saat ini baru terbukti: Workspace dan Chat memiliki input/output shape procedure
            yang identik. Persisted shared executionId = Frontier 1 (NOT PROVEN).
          </p>
        </SectionCard>
      </Section>

      <div className="p-5 rounded-xl border border-neutral-800 bg-neutral-900/30 mb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-mono uppercase tracking-wider text-neutral-400">Daftar Surface</h3>
          <input
            type="text"
            placeholder="Cari surface..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-1.5 bg-neutral-800 border border-neutral-700 rounded-lg text-sm text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-sky-600"
          />
        </div>
      </div>

      {filteredSurfaces.map((s: any) => (
        <Section
          eyebrow={s.status || 'pending'}
          title={<Link href={`/surfaces/${s.id}`} className="hover:text-sky-300 transition-colors">{s.name || 'N/A'}</Link>}
          key={s.id || Math.random()}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-sm text-neutral-300 max-w-2xl">Type: {s.type || 'N/A'}</p>
            <StatusBadge status={s.status || 'pending'} />
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(s.routes || []).map((route: string, i: number) => (
              <div
                key={i}
                className="p-3 rounded-lg border border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 transition-colors"
              >
                <code className="block text-sm text-sky-400 font-mono mb-2 break-all">
                  {route}
                </code>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </div>
  );
}