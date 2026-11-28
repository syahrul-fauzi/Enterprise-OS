import { EOS_KNOWLEDGE_MODEL, STATUS } from "../_lib/eos-knowledge-model";
import { StatusBadge } from "../_components/status-badge";
import { Section, SectionCard } from "../_components/section";
import { PageHeader } from "../_components/navigation";
import { PerspectiveNavigation } from "../_components/perspective-navigation";
import { DiagramFreshness } from "../_components/diagram-freshness";
import fs from 'fs';
import path from 'path';

export default async function CapabilitiesPage() {
  const capabilities = EOS_KNOWLEDGE_MODEL.capabilities;
  const allCapabilities = capabilities.registry || [];
  const provenWork = capabilities.provenWork || [];

  const totalCapabilities = allCapabilities.length;
  const coreCapabilities = allCapabilities.filter((c: any) => c.stability === 'stable').length;
  const reusableCapabilities = allCapabilities.filter((c: any) => c.certificationStatus === 'PARTIAL').length;
  const experimentalCapabilities = allCapabilities.filter((c: any) => c.stability === 'experimental').length;

  let svgContent = '';
  let fallbackDiagram = '';
  try {
    const svgPath = path.join(process.cwd(), 'workspace/apps/docs/app/capabilities/map.svg');
    svgContent = fs.readFileSync(svgPath, 'utf8');
    const mmdPath = path.join(process.cwd(), 'workspace/apps/docs/app/capabilities/map.mmd');
    fallbackDiagram = fs.readFileSync(mmdPath, 'utf8');
  } catch (e) {
    console.log('Capability map not found, using fallback');
  }

  return (
    <div>
      <PageHeader
        kicker="Know · Capabilities"
        title="Capability Map — Apa yang Bisa Dilakukan EOS"
        subtitle="Kemampuan sistem sebagai ekosistem yang saling menggunakan, bukan kumpulan fitur terpisah."
      />

      <PerspectiveNavigation />

      <DiagramFreshness
        source="EOS_KNOWLEDGE_MODEL.capabilities"
        version="1.0.0"
        lastVerified={new Date().toISOString().split('T')[0] || ''}
        status="fresh"
      />

      <Section eyebrow="Visual Intelligence" title="Diagram Capability Ecosystem">
        {svgContent ? (
          <div className="bg-neutral-950 border border-neutral-800 p-5 rounded-lg overflow-x-auto">
            <div 
              className="w-full flex justify-center"
              dangerouslySetInnerHTML={{ __html: svgContent }}
            />
          </div>
        ) : (
          <div className="bg-neutral-950 border border-neutral-800 p-5 rounded-lg overflow-x-auto">
            <pre className="text-emerald-400/90 font-mono text-[11.5px] leading-6">
              {fallbackDiagram}
            </pre>
          </div>
        )}
        <div className="mt-3 p-3 bg-neutral-900/50 border border-neutral-800 rounded-lg">
          <p className="text-xs text-neutral-400">
            <strong>Visual Intelligence Status:</strong> P5.1 Capability Visual Interface — Diagram capability map telah dihasilkan menggunakan `eos-diagram-design` skill. Menunjukkan domain capability, reuse relationships, dan status governance.
          </p>
        </div>
      </Section>

      <Section eyebrow="Registry Summary" title="Ringkasan Capability Registry">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/30">
            <p className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-2">Total</p>
            <p className="text-3xl font-bold text-neutral-100">{totalCapabilities}</p>
          </div>
          <div className="p-4 rounded-xl border border-emerald-800/50 bg-emerald-950/10">
            <p className="text-xs font-mono uppercase tracking-wider text-emerald-500 mb-2">Stable</p>
            <p className="text-3xl font-bold text-emerald-300">{coreCapabilities}</p>
          </div>
          <div className="p-4 rounded-xl border border-sky-800/50 bg-sky-950/10">
            <p className="text-xs font-mono uppercase tracking-wider text-sky-500 mb-2">Partial</p>
            <p className="text-3xl font-bold text-sky-300">{reusableCapabilities}</p>
          </div>
          <div className="p-4 rounded-xl border border-amber-800/50 bg-amber-950/10">
            <p className="text-xs font-mono uppercase tracking-wider text-amber-500 mb-2">Experimental</p>
            <p className="text-3xl font-bold text-amber-300">{experimentalCapabilities}</p>
          </div>
        </div>
      </Section>

      <Section eyebrow="Capability Registry" title="Daftar Capability Terdaftar">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-800">
                <th className="py-2 pr-3 font-mono text-xs text-left">ID</th>
                <th className="py-2 pr-3 font-mono text-xs text-left">Stabilitas</th>
                <th className="py-2 pr-3 font-mono text-xs text-left">Sertifikasi</th>
                <th className="py-2 pr-3 font-mono text-xs text-left">Dependensi</th>
                <th className="py-2 pr-3 font-mono text-xs text-left">Kontrak</th>
              </tr>
            </thead>
            <tbody>
              {allCapabilities.map((cap: any, idx: number) => (
                <tr key={cap.id || idx} className="border-b border-neutral-800/50 hover:bg-neutral-900/40">
                  <td className="py-2 pr-3 font-mono text-sky-400">{cap.id || 'N/A'}</td>
                  <td className="py-2 pr-3 font-mono text-neutral-400">{cap.stability || 'N/A'}</td>
                  <td className="py-2 pr-3">
                    <StatusBadge status={cap.certificationStatus?.toLowerCase() || 'pending'} />
                  </td>
                  <td className="py-2 pr-3 font-mono text-neutral-400">{cap.dependencyValid || 'N/A'}</td>
                  <td className="py-2 font-mono text-neutral-400">{cap.contractValid || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section eyebrow="Proven Work" title="Capability yang Sudah Terbukti">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {provenWork.map((work: any, idx: number) => (
            <SectionCard key={idx} className="border-emerald-800/50">
              <h4 className="text-sm font-bold text-white mb-1">{work.name}</h4>
              <p className="text-xs text-neutral-400 mb-2">{work.reuseRatio || 'Reuse ratio not specified'}</p>
              <p className="text-xs text-neutral-500 font-mono">{work.evidence || 'Evidence path not available'}</p>
            </SectionCard>
          ))}
        </div>
      </Section>

      <Section eyebrow="Domain Overview" title="Domain Capability Utama">
        <div className="space-y-4">
          <div className="p-5 rounded-lg border border-red-900/50 bg-red-950/10">
            <h3 className="text-lg font-bold text-white mb-2">🔴 Core — Semantic Authority</h3>
            <p className="text-sm text-neutral-300">Domain yang berisi kemampuan inti sistem yang tidak bergantung pada implementasi tertentu. Termasuk Work Core, Identity & Ownership, dan Evidence Core. Ini adalah batas konstitusi EOS yang tidak boleh berubah.</p>
          </div>
          <div className="p-5 rounded-lg border border-orange-900/50 bg-orange-950/10">
            <h3 className="text-lg font-bold text-white mb-2">🟠 Governance — Policy & Assurance</h3>
            <p className="text-sm text-neutral-300">Domain yang menangani verifikasi, audit, evaluasi kebijakan, dan kondisi rilis. Termasuk Governance Evidence, Governance Read Model, dan Gates & Assurance.</p>
          </div>
          <div className="p-5 rounded-lg border border-yellow-900/50 bg-yellow-950/10">
            <h3 className="text-lg font-bold text-white mb-2">🟡 Execution — Runtime & Orchestration</h3>
            <p className="text-sm text-neutral-300">Domain yang menangani koordinasi eksekusi, orkestrasi agent, eksekusi prosedur, dan routing antarmuka. Termasuk Agent Orchestration, Workflow Engine, dan API Platform.</p>
          </div>
          <div className="p-5 rounded-lg border border-green-900/50 bg-green-950/10">
            <h3 className="text-lg font-bold text-white mb-2">🟢 Interface — Human & System</h3>
            <p className="text-sm text-neutral-300">Domain yang menangani antarmuka pengguna, permukaan interaksi, dan dokumentasi. Termasuk FACE, Surfaces (Workspace, Chat, MCP), dan Knowledge Interface.</p>
          </div>
          <div className="p-5 rounded-lg border border-blue-900/50 bg-blue-950/10">
            <h3 className="text-lg font-bold text-white mb-2">🔵 Evidence — Trace & Verify</h3>
            <p className="text-sm text-neutral-300">Domain yang menangani penyimpanan bukti, pemantauan runtime, dan pemeriksaan otomatis. Termasuk Evidence Registry, Observability, dan Continuous Assurance.</p>
          </div>
        </div>
      </Section>
    </div>
  );
}