'use client';

import Link from 'next/link';
import { getSurfacesData, getProceduresData } from '../../_lib/registry-client';
import { PageHeader } from '../../_components/navigation';
import { StatusBadge } from '../../_components/status-badge';
import { DataSourceBadge } from '../../_components/data-source-badge';
import { Section, SectionCard, LabeledRow } from '../../_components/section';

interface SurfaceDetailPageProps {
  params: { id: string };
}

export default function SurfaceDetailPage({ params }: SurfaceDetailPageProps) {
  const { id } = params;
  const sf = getSurfacesData();
  const proceduresData = getProceduresData();
  
  const surfaces = sf.surfaces || [];
  const surface = surfaces.find((s: any) => s.id === id);

  if (!surface) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <p className="text-neutral-300">Surface dengan ID <code className="text-sky-300">{id}</code> tidak ditemukan.</p>
        <Link href="/surfaces" className="text-sky-400 hover:text-sky-300 mt-4 inline-block">← Kembali ke daftar surface</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader
          kicker="Explore · Surfaces"
          title={`Surface: ${surface.name || id}`}
          subtitle="Detail lengkap experience surface yang terdaftar dalam Work Core"
        />
        <Link href="/surfaces" className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-200 transition-colors">
          ← Kembali ke Daftar Surface
        </Link>
      </div>

      <DataSourceBadge dataSource={sf.dataSource} />

      <Section eyebrow="Identity" title="Informasi Utama">
        <SectionCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white text-xl">{surface.name || 'N/A'}</h3>
            <StatusBadge status={surface.status || 'pending'} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <LabeledRow label="Surface ID" value={<code className="text-xs text-sky-300">{surface.id || 'N/A'}</code>} />
            <LabeledRow label="Type" value={<span className="text-neutral-300">{surface.type || 'N/A'}</span>} />
          </div>
        </SectionCard>
      </Section>

      <Section eyebrow="Routes" title="Daftar Route Surface">
        <SectionCard>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(surface.routes || []).map((route: string, i: number) => (
              <div
                key={i}
                className="p-3 rounded-lg border border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 transition-colors"
              >
                <code className="block text-sm text-sky-400 font-mono break-all">
                  {route}
                </code>
              </div>
            ))}
          </div>
        </SectionCard>
      </Section>
      
      <Section eyebrow="Related" title="Knowledge Terkait">
        <SectionCard>
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-white mb-3">Prosedur yang Dipanggil Oleh Surface Ini</h4>
              {(() => {
                const procedures = proceduresData.active || [];
                const calledProcedures = procedures.filter((p: any) => 
                  (surface.routes || []).some((route: string) => route.includes(p.id))
                );
                return calledProcedures.length === 0 ? (
                  <p className="text-sm text-neutral-400">Belum ada prosedur yang terdaftar dipanggil oleh surface ini.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {calledProcedures.map((p: any, idx: number) => (
                      <Link key={idx} href={`/procedures/${p.id}`} className="block p-3 rounded-lg bg-neutral-800/30 border border-neutral-800 hover:bg-neutral-800/50 transition-colors">
                        <p className="font-mono text-sm text-sky-300">{p.name || p.id}</p>
                      </Link>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        </SectionCard>
      </Section>
    </div>
  );
}