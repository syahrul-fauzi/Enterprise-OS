'use client';

import Link from 'next/link';
import { getGateStatus, getCapabilityRegistry, getEvidenceReconAudit } from '../../_lib/registry-client';
import { PageHeader } from '../../_components/navigation';
import { StatusBadge } from '../../_components/status-badge';
import { DataSourceBadge } from '../../_components/data-source-badge';
import { Section, SectionCard, LabeledRow } from '../../_components/section';

interface GateDetailPageProps {
  params: { id: string };
}

export default function GateDetailPage({ params }: GateDetailPageProps) {
  const { id } = params;
  const gates = getGateStatus();
  const capabilitiesData = getCapabilityRegistry();
  const reconAudit = getEvidenceReconAudit();
  
  const gateList = gates.gates || [];
  const gate = gateList.find((g: any) => g.name === id);
  const capabilities = capabilitiesData.capabilities || [];
  const findings = reconAudit.findings || { existing_capabilities_found: [], missing_capabilities: [] };
  const provenCapabilities = findings.existing_capabilities_found || [];
  const pendingCapabilities = findings.missing_capabilities || [];
  
  const relatedProvenCapabilities = capabilities.filter((c: any) => provenCapabilities.includes(c.id));
  const relatedPendingCapabilities = capabilities.filter((c: any) => pendingCapabilities.includes(c.id));

  if (!gate) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <p className="text-neutral-300">Gate dengan ID <code className="text-sky-300">{id}</code> tidak ditemukan.</p>
        <Link href="/gates" className="text-sky-400 hover:text-sky-300 mt-4 inline-block">← Kembali ke daftar gate</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader
          kicker="Assure · Gates"
          title={`Gate: ${gate.name || id}`}
          subtitle="Detail lengkap status verifikasi gate yang terdaftar dalam Work Core"
        />
        <Link href="/gates" className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-200 transition-colors">
          ← Kembali ke Daftar Gate
        </Link>
      </div>

      <DataSourceBadge dataSource={gates.dataSource} />

      <Section eyebrow="Identity" title="Informasi Utama">
        <SectionCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white text-xl">{gate.name || 'N/A'}</h3>
            <StatusBadge status={gate.status || 'pending'} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <LabeledRow label="Gate ID" value={<code className="text-xs text-sky-300">{gate.name || 'N/A'}</code>} />
            <LabeledRow label="Status" value={<span className="text-neutral-300">{(gate.status || 'pending').toUpperCase()}</span>} />
          </div>
        </SectionCard>
      </Section>

      <Section eyebrow="Verification" title="Kriteria Verifikasi">
        <SectionCard>
          <p className="text-neutral-300">Gate ini merupakan bagian dari alur verifikasi berkelanjutan untuk memastikan kualitas sistem.</p>
        </SectionCard>
      </Section>
      
      <Section eyebrow="Related" title="Knowledge Terkait">
        <SectionCard>
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-emerald-300 mb-3">Capability yang Sudah Lulus Verifikasi Gate Ini</h4>
              {relatedProvenCapabilities.length === 0 ? (
                <p className="text-sm text-neutral-400">Belum ada capability yang terdaftar lulus verifikasi gate ini.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {relatedProvenCapabilities.map((c: any, idx: number) => (
                    <Link key={idx} href={`/capabilities/${c.id}`} className="block p-3 rounded-lg bg-emerald-900/20 border border-emerald-800/50 hover:bg-emerald-900/30 transition-colors">
                      <p className="font-mono text-sm text-emerald-300">{c.name || c.id}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            
            <div>
              <h4 className="font-semibold text-amber-300 mb-3">Capability yang Masih Menunggu Verifikasi Gate Ini</h4>
              {relatedPendingCapabilities.length === 0 ? (
                <p className="text-sm text-neutral-400">Tidak ada capability yang terdaftar menunggu verifikasi gate ini.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {relatedPendingCapabilities.map((c: any, idx: number) => (
                    <Link key={idx} href={`/capabilities/${c.id}`} className="block p-3 rounded-lg bg-amber-900/20 border border-amber-800/50 hover:bg-amber-900/30 transition-colors">
                      <p className="font-mono text-sm text-amber-300">{c.name || c.id}</p>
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