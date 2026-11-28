'use client';

import Link from 'next/link';
import { getEvidenceReconAudit, getEvidenceProducerConvergence, getCapabilityRegistry } from '../../_lib/registry-client';
import { PageHeader } from '../../_components/navigation';
import { StatusBadge } from '../../_components/status-badge';
import { DataSourceBadge } from '../../_components/data-source-badge';
import { Section, SectionCard, LabeledRow } from '../../_components/section';

interface EvidenceDetailPageProps {
  params: { id: string };
}

export default function EvidenceDetailPage({ params }: EvidenceDetailPageProps) {
  const { id } = params;
  const reconAudit = getEvidenceReconAudit();
  const producerReport = getEvidenceProducerConvergence();
  const capabilitiesData = getCapabilityRegistry();
  
  const findings = reconAudit.findings || { existing_capabilities_found: [], missing_capabilities: [] };
  const existingCapabilities = findings.existing_capabilities_found || [];
  const missingCapabilities = findings.missing_capabilities || [];
  const producers = producerReport.producers || [];
  const capabilities = capabilitiesData.capabilities || [];
  
  const relatedCapability = capabilities.find((c: any) => c.id === id);
  const isExisting = existingCapabilities.includes(id);
  const isMissing = missingCapabilities.includes(id);

  if (!isExisting && !isMissing) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <p className="text-neutral-300">Evidence dengan ID <code className="text-sky-300">{id}</code> tidak ditemukan.</p>
        <Link href="/evidence" className="text-sky-400 hover:text-sky-300 mt-4 inline-block">← Kembali ke daftar evidence</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader
          kicker="Assure · Evidence"
          title={`Evidence: ${id}`}
          subtitle="Detail lengkap bukti verifikasi yang terdaftar dalam Work Core"
        />
        <Link href="/evidence" className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-200 transition-colors">
          ← Kembali ke Daftar Evidence
        </Link>
      </div>

      <DataSourceBadge dataSource={reconAudit.dataSource} />

      <Section eyebrow="Status" title="Status Evidence">
        <SectionCard className={isExisting ? 'border-emerald-800/50' : 'border-amber-800/50'}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-xl">{id}</h3>
            <StatusBadge status={isExisting ? 'proven' : 'pending'} />
          </div>
        </SectionCard>
      </Section>

      {isExisting && (
        <Section eyebrow="Verification" title="Detail Verifikasi">
          <SectionCard>
            <p className="text-neutral-300">Capability ini sudah terverifikasi dan memiliki bukti yang cukup.</p>
          </SectionCard>
        </Section>
      )}

      {isMissing && (
        <Section eyebrow="Gap" title="Kekurangan Evidence">
          <SectionCard className="border-amber-800/50">
            <p className="text-neutral-300">Capability ini masih membutuhkan bukti verifikasi tambahan untuk mencapai status proven.</p>
          </SectionCard>
        </Section>
      )}

      <Section eyebrow="Producer" title="Producer yang Menghasilkan Evidence">
        <SectionCard>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {producers.map((producer: any, idx: number) => (
              <div key={idx} className="p-3 rounded-lg bg-neutral-800/30 border border-neutral-800">
                <p className="font-mono text-sm text-neutral-200">{producer.name || 'unknown'}</p>
                <p className="text-xs text-neutral-400 mt-1">{producer.evidence_count || 0} evidence</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </Section>
      
      <Section eyebrow="Related" title="Knowledge Terkait">
        <SectionCard>
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-white mb-3">Capability yang Terkait Dengan Evidence Ini</h4>
              {!relatedCapability ? (
                <p className="text-sm text-neutral-400">Tidak ada capability yang terdaftar terkait dengan evidence ini.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <Link href={`/capabilities/${relatedCapability.id}`} className="block p-3 rounded-lg bg-neutral-800/30 border border-neutral-800 hover:bg-neutral-800/50 transition-colors">
                    <p className="font-mono text-sm text-sky-300">{relatedCapability.name || relatedCapability.id}</p>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </SectionCard>
      </Section>
    </div>
  );
}