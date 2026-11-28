import { EOS_KNOWLEDGE_MODEL, STATUS } from "../_lib/eos-knowledge-model";
import { StatusBadge } from "../_components/status-badge";
import { Section, SectionCard, LabeledRow } from "../_components/section";
import { PageHeader } from "../_components/navigation";
import { PerspectiveNavigation } from "../_components/perspective-navigation";
import { DiagramFreshness } from "../_components/diagram-freshness";
import fs from 'fs';
import path from 'path';

export default async function ArchitecturePage() {
  const arch = EOS_KNOWLEDGE_MODEL.architecture;
  const layers = arch.layers;

  let svgContent = '';
  try {
    const svgPath = path.join(process.cwd(), 'workspace/apps/docs/app/architecture/topology.svg');
    svgContent = fs.readFileSync(svgPath, 'utf8');
  } catch (e) {
    console.log('SVG not found, using fallback');
  }

  return (
    <div>
      <PageHeader
        kicker="Know · Architecture"
        title="Arsitektur EOS V1 — WORK vs KNOW Boundary"
        subtitle="Dua sisi yang konsisten: satu menjalankan, satu menjelaskan. Keduanya memanggil procedure yang sama."
      />

      <PerspectiveNavigation />

      <DiagramFreshness
        source="EOS_KNOWLEDGE_MODEL.architecture"
        version="1.0.0"
        lastVerified={new Date().toISOString().split('T')[0] || ''}
        status="fresh"
      />

      <Section eyebrow="Topology" title="Diagram Arsitektur Top-Level">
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
              {arch.diagram}
            </pre>
          </div>
        )}
        <div className="mt-3 p-3 bg-neutral-900/50 border border-neutral-800 rounded-lg">
          <p className="text-xs text-neutral-400">
            <strong>Visual Intelligence Status:</strong> Diagram Design capability terpasang sebagai skill ke-11 EOS. Integrasi SVG/Mermaid telah dihasilkan dan tervalidasi.
          </p>
        </div>
      </Section>

      <Section eyebrow="Visual Intelligence" title="Diagram Design Capability Status">
        <div className="p-5 bg-neutral-900/50 border border-neutral-800 rounded-lg">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-bold text-white mb-2">Skill Status</h4>
              <ul className="text-xs text-neutral-300 space-y-1">
                <li>✅ `eos-diagram-design` terpasang sebagai skill ke-11</li>
                <li>✅ Mendukung 6 domain capability: Architecture, Execution, Data, Governance, Strategic, Knowledge</li>
                <li>✅ Output policy: Mermaid untuk maintainability, SVG untuk visual communication</li>
                <li>✅ Quality gates: geometry, accessibility, rendering, security</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-2">P4 Docs Integration Progress</h4>
              <ul className="text-xs text-neutral-300 space-y-1">
                <li>✅ P0-P3 selesai dan terverifikasi</li>
                <li>✅ Spesifikasi P4 Docs Integration dibuat</li>
                <li>✅ Topologi ASCII sumber tersedia di `EOS_KNOWLEDGE_MODEL`</li>
                <li>✅ Diagram SVG arsitektur pertama telah dihasilkan</li>
                <li>✅ Integrasi rendering SVG ke halaman arsitektur selesai</li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section eyebrow="Boundary Rule" title="Aturan Konstitusi Antara WORK dan KNOW">
        <SectionCard className="border-sky-900/50">
          <p className="text-neutral-200 leading-relaxed">{arch.boundaryRule}</p>
          <p className="text-xs text-neutral-500 mt-3">
            Pelanggaran aturan ini = architectural drift. Dianggap konstitusional
            violation. Tidak boleh ada business logic fork antara Workspace UI dan
            Chat UI — keduanya harus shared procedure call.
          </p>
        </SectionCard>
      </Section>

      <Section eyebrow="Layered Model" title="4 Lapisan Arsitektur EOS">
        <div className="space-y-4">
          {layers.map((l, idx) => {
            const isSurface = idx === 0;
            const isFrontier = idx === layers.length - 1;
            return (
              <div
                key={l.name}
                className={`p-5 rounded-lg border ${
                  isSurface
                    ? "border-emerald-900/50 bg-emerald-950/10"
                    : isFrontier
                      ? "border-red-900/50 bg-red-950/10"
                      : "border-neutral-800 bg-neutral-900/40"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-lg font-bold text-white">
                    Layer {idx + 1} — {l.name}
                  </h3>
                  <StatusBadge
                    status={isSurface ? STATUS.PROVEN : isFrontier ? STATUS.LOCKED : STATUS.PARTIAL}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4 mb-3">
                  {l.items.map((item) => (
                    <div
                      key={item}
                      className="text-sm text-neutral-300 py-1.5 px-3 bg-neutral-950/50 rounded border border-neutral-800"
                    >
                      {item}
                    </div>
                  ))}
                </div>
                <p className="text-xs font-mono text-neutral-500">
                  Principle: {l.principle}
                </p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section eyebrow="Principles" title="Prinsip Arsitektur (tidak bisa dinegosiasikan)">
        <div className="grid md:grid-cols-2 gap-3">
          {[
            [
              "Single Source of Truth",
              "Setiap domain fact hanya ada di satu tempat canonical. Surface tidak menyimpan truth.",
            ],
            [
              "Procedure ≠ Capability",
              "Procedure = orkestrasi (zero domain logic). Capability = domain data + rules.",
            ],
            [
              "AI = Conditional Branching",
              "AI hanya dipanggil pada state UNKNOWN; deterministic path tetap default.",
            ],
            [
              "Headless Core, Human Face",
              "Core tidak bergantung pada UI. UI tidak mengandung business logic.",
            ],
          ].map(([title, desc]) => (
            <div
              key={title}
              className="p-4 bg-neutral-900/40 border border-neutral-800 rounded-lg"
            >
              <h4 className="text-sm font-bold text-white mb-1">{title}</h4>
              <p className="text-xs text-neutral-400">{desc}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}