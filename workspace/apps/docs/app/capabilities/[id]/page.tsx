'use client';

import Link from 'next/link';
import { getCapabilityRegistry, getProceduresData, getEvidenceReconAudit, getGateStatus } from '../../_lib/registry-client';
import { PageHeader } from '../../_components/navigation';
import { StatusBadge } from '../../_components/status-badge';
import { DataSourceBadge } from '../../_components/data-source-badge';
import { ProvenanceBadge } from '../../_components/provenance-badge';
import { AdoptionGuide } from '../../_components/adoption-guide';
import { Section, SectionCard, LabeledRow } from '../../_components/section';

interface CapabilityDetailPageProps {
  params: { id: string };
}

export default function CapabilityDetailPage({ params }: CapabilityDetailPageProps) {
  const { id } = params;
  const registry = getCapabilityRegistry();
  const proceduresData = getProceduresData();
  const evidenceData = getEvidenceReconAudit();
  const gatesData = getGateStatus();
  
  const capabilities = registry.capabilities || [];
  const capability = capabilities.find((c: any) => c.id === id);
  
  const procedures = proceduresData.procedures || [];
  const relatedProcedures = procedures.filter((p: any) => 
    (p.inputs || []).some((input: any) => input.type === 'capability' && input.id === id) ||
    (p.outputs || []).some((output: any) => output.type === 'capability' && output.id === id)
  );
  
  const existingCapabilities = evidenceData.findings?.existing_capabilities_found || [];
  const relatedEvidence = existingCapabilities.filter((capId: string) => capId === id);
  
  const gateList = gatesData.gates || [];
  const relatedGates = gateList.filter((gate: any) => 
    (gate.requirements || []).some((req: any) => req.type === 'capability' && req.id === id)
  );

  if (!capability) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <p className="text-neutral-300">Capability dengan ID <code className="text-sky-300">{id}</code> tidak ditemukan.</p>
        <Link href="/capabilities" className="text-sky-400 hover:text-sky-300 mt-4 inline-block">← Kembali ke daftar capability</Link>
      </div>
    );
  }

  const isDependencyValid = Boolean(capability.dependencyValid);
  const isContractValid = Boolean((capability as any).contractValid);
  const isProviderValid = Boolean((capability as any).providerValid);
  const isCompatibilityValid = Boolean((capability as any).compatibilityValid);
  const isPerformanceValid = Boolean((capability as any).performanceValid);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader
          kicker="Explore · Capabilities"
          title={`Capability: ${capability.name || id}`}
          subtitle="Detail lengkap kemampuan sistem yang terdaftar dalam Work Core"
        />
        <Link href="/capabilities" className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-200 transition-colors">
          ← Kembali ke Daftar Capability
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <DataSourceBadge dataSource={registry.dataSource} />
        <ProvenanceBadge 
          source="registry" 
          lastVerified="N/A" 
          verificationStatus={capability.certificationStatus === 'proven' ? 'proven' : 'pending'} 
        />
      </div>

      <Section eyebrow="Identity" title="Informasi Utama">
        <SectionCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white text-xl">{capability.name || 'N/A'}</h3>
            <StatusBadge status={capability.stability || 'pending'} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <LabeledRow label="Capability ID" value={<code className="text-xs text-sky-300">{capability.id || 'N/A'}</code>} />
            <LabeledRow label="Stability" value={<span className="text-neutral-300">{capability.stability || 'N/A'}</span>} />
            <LabeledRow label="Certification Status" value={<span className="text-neutral-300">{capability.certificationStatus || 'N/A'}</span>} />
          </div>
        </SectionCard>
      </Section>

      <Section eyebrow="Validation" title="Status Validasi">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SectionCard className={isDependencyValid ? 'border-emerald-800/50' : 'border-red-800/50'}>
            <h4 className="font-semibold text-white mb-2">Dependency</h4>
            <p className={`text-sm ${isDependencyValid ? 'text-emerald-300' : 'text-red-300'}`}>
              {String(capability.dependencyValid || 'N/A')}
            </p>
          </SectionCard>
          <SectionCard className={isContractValid ? 'border-emerald-800/50' : 'border-red-800/50'}>
            <h4 className="font-semibold text-white mb-2">Contract</h4>
            <p className={`text-sm ${isContractValid ? 'text-emerald-300' : 'text-red-300'}`}>
              {String((capability as any).contractValid || 'N/A')}
            </p>
          </SectionCard>
          <SectionCard className={isProviderValid ? 'border-emerald-800/50' : 'border-red-800/50'}>
            <h4 className="font-semibold text-white mb-2">Provider</h4>
            <p className={`text-sm ${isProviderValid ? 'text-emerald-300' : 'text-red-300'}`}>
              {String((capability as any).providerValid || 'N/A')}
            </p>
          </SectionCard>
          <SectionCard className={isCompatibilityValid ? 'border-emerald-800/50' : 'border-red-800/50'}>
            <h4 className="font-semibold text-white mb-2">Compatibility</h4>
            <p className={`text-sm ${isCompatibilityValid ? 'text-emerald-300' : 'text-red-300'}`}>
              {String((capability as any).compatibilityValid || 'N/A')}
            </p>
          </SectionCard>
          <SectionCard className={isPerformanceValid ? 'border-emerald-800/50' : 'border-red-800/50'}>
            <h4 className="font-semibold text-white mb-2">Performance</h4>
            <p className={`text-sm ${isPerformanceValid ? 'text-emerald-300' : 'text-red-300'}`}>
              {String((capability as any).performanceValid || 'N/A')}
            </p>
          </SectionCard>
        </div>
      </Section>

      <Section eyebrow="Related" title="Knowledge Terkait">
        <SectionCard>
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-white mb-3">Prosedur yang Menggunakan Capability Ini</h4>
              {relatedProcedures.length === 0 ? (
                <p className="text-sm text-neutral-400">Tidak ada prosedur yang terdaftar menggunakan capability ini.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {relatedProcedures.map((p: any, idx: number) => (
                    <Link key={idx} href={`/procedures/${p.id}`} className="block p-3 rounded-lg bg-neutral-800/30 border border-neutral-800 hover:bg-neutral-800/50 transition-colors">
                      <p className="font-mono text-sm text-sky-300">{p.name || p.id}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-3">Evidence yang Mendukung Capability Ini</h4>
              {relatedEvidence.length === 0 ? (
                <p className="text-sm text-neutral-400">Belum ada evidence yang terdaftar untuk capability ini.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {relatedEvidence.map((evidenceId: string, idx: number) => (
                    <Link key={idx} href={`/evidence/${evidenceId}`} className="block p-3 rounded-lg bg-emerald-900/20 border border-emerald-800/50 hover:bg-emerald-900/30 transition-colors">
                      <code className="text-sm font-mono text-emerald-300">{evidenceId}</code>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-3">Gate yang Memverifikasi Capability Ini</h4>
              {relatedGates.length === 0 ? (
                <p className="text-sm text-neutral-400">Belum ada gate yang memverifikasi capability ini.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {relatedGates.map((gate: any, idx: number) => (
                    <Link key={idx} href={`/gates/${gate.name}`} className="block p-3 rounded-lg bg-neutral-800/30 border border-neutral-800 hover:bg-neutral-800/50 transition-colors">
                      <p className="font-mono text-sm text-neutral-200">{gate.name}</p>
                      <p className="text-xs text-neutral-400 mt-1">{gate.status || 'pending'}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </SectionCard>
      </Section>

      <AdoptionGuide type="capability" />
    </div>
  );
}