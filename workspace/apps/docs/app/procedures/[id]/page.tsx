'use client';

import Link from 'next/link';
import { getProceduresData, getCapabilityRegistry, getSurfacesData } from '../../_lib/registry-client';
import { PageHeader } from '../../_components/navigation';
import { StatusBadge } from '../../_components/status-badge';
import { DataSourceBadge } from '../../_components/data-source-badge';
import { Section, SectionCard, LabeledRow } from '../../_components/section';

interface ProcedureDetailPageProps {
  params: { id: string };
}

export default function ProcedureDetailPage({ params }: ProcedureDetailPageProps) {
  const { id } = params;
  const proc = getProceduresData();
  const capabilitiesData = getCapabilityRegistry();
  const surfacesData = getSurfacesData();
  
  const activeProcedures = Array.isArray(proc.active) ? proc.active : [];
  const procedure = activeProcedures.find((p: any) => p.id === id);
  
  const capabilities = capabilitiesData.capabilities || [];
  const usedCapabilities = capabilities.filter((c: any) => 
    (procedure.inputs || []).some((input: any) => input.type === 'capability' && input.id === c.id) ||
    (procedure.outputs || []).some((output: any) => output.type === 'capability' && output.id === c.id)
  );
  
  const surfaces = surfacesData.surfaces || [];
  const callingSurfaces = surfaces.filter((s: any) => 
    (s.routes || []).some((route: string) => route.includes(id))
  );

  if (!procedure) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <p className="text-neutral-300">Procedure dengan ID <code className="text-sky-300">{id}</code> tidak ditemukan.</p>
        <Link href="/procedures" className="text-sky-400 hover:text-sky-300 mt-4 inline-block">← Kembali ke daftar procedure</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader
          kicker="Execute · Procedures"
          title={`Procedure: ${procedure.name || id}`}
          subtitle="Detail lengkap orkestrasi procedure yang terdaftar dalam Work Core"
        />
        <Link href="/procedures" className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-200 transition-colors">
          ← Kembali ke Daftar Procedure
        </Link>
      </div>

      <DataSourceBadge dataSource={proc.dataSource} />

      <Section eyebrow="Identity" title="Informasi Utama">
        <SectionCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white text-xl">{procedure.name || 'N/A'}</h3>
            <StatusBadge status={procedure.status || 'pending'} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <LabeledRow label="Procedure ID" value={<code className="text-xs text-sky-300">{procedure.id || 'N/A'}</code>} />
            <LabeledRow label="Contract" value={<code className="text-xs text-sky-300">{((procedure as any).contractPath || 'N/A')}</code>} />
            <LabeledRow label="Implementation" value={<code className="text-xs text-sky-300">{((procedure as any).implementationPath || 'N/A')}</code>} />
          </div>
        </SectionCard>
      </Section>

      <Section eyebrow="Inputs" title="Input Parameters">
        <SectionCard>
          <ul className="space-y-2">
            {((procedure as any).inputs || []).map((i: any, idx: number) => (
              <li key={idx} className="text-sm text-neutral-300 px-3 py-1.5 rounded bg-neutral-950/60 border border-neutral-800">
                <code className="text-emerald-400">{typeof i === 'object' ? JSON.stringify(i) : i}</code>
              </li>
            ))}
          </ul>
        </SectionCard>
      </Section>

      <Section eyebrow="Outputs" title="Output Parameters">
        <SectionCard>
          <ul className="space-y-2">
            {((procedure as any).outputs || []).map((o: any, idx: number) => (
              <li key={idx} className="text-sm text-neutral-300 px-3 py-1.5 rounded bg-neutral-950/60 border border-neutral-800">
                <code className="text-sky-400">{typeof o === 'object' ? JSON.stringify(o) : o}</code>
              </li>
            ))}
          </ul>
        </SectionCard>
      </Section>

      <Section eyebrow="Step Execution" title="Langkah-langkah Orkestrasi">
        <ol className="space-y-3">
          {((procedure as any).steps || []).map((s: any, i: number) => {
            const isConditional = s.kind === "ai.investigate";
            return (
              <li
                key={s.stepId || i}
                className={`p-4 rounded-lg border-l-4 ${
                  isConditional
                    ? "border-amber-500 bg-amber-950/10 border-amber-900/50 border"
                    : "border-emerald-500 bg-neutral-900/40 border-neutral-800"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono text-neutral-500">{s.stepId || `Step ${i + 1}`}</span>
                    <span className="font-semibold text-white">{s.name || 'N/A'}</span>
                  </div>
                  <StatusBadge status={s.status || 'pending'} />
                </div>
                <p className="text-sm text-neutral-300">{s.description || 'N/A'}</p>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section eyebrow="Related" title="Knowledge Terkait">
        <SectionCard>
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-white mb-3">Capability yang Digunakan Oleh Prosedur Ini</h4>
              {usedCapabilities.length === 0 ? (
                <p className="text-sm text-neutral-400">Tidak ada capability yang terdaftar digunakan oleh prosedur ini.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {usedCapabilities.map((c: any, idx: number) => (
                    <Link key={idx} href={`/capabilities/${c.id}`} className="block p-3 rounded-lg bg-neutral-800/30 border border-neutral-800 hover:bg-neutral-800/50 transition-colors">
                      <p className="font-mono text-sm text-sky-300">{c.name || c.id}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-3">Surface yang Memanggil Prosedur Ini</h4>
              {callingSurfaces.length === 0 ? (
                <p className="text-sm text-neutral-400">Belum ada surface yang terdaftar memanggil prosedur ini.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {callingSurfaces.map((s: any, idx: number) => (
                    <Link key={idx} href={`/surfaces/${s.id}`} className="block p-3 rounded-lg bg-neutral-800/30 border border-neutral-800 hover:bg-neutral-800/50 transition-colors">
                      <p className="font-mono text-sm text-sky-300">{s.name || s.id}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </SectionCard>
      </Section>
    </div>
  );
}