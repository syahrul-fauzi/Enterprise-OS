import { EOS_KNOWLEDGE_MODEL, STATUS } from "../_lib/eos-knowledge-model";
import { StatusBadge } from "../_components/status-badge";
import { Section, SectionCard, LabeledRow } from "../_components/section";
import { PageHeader } from "../_components/navigation";
import { PerspectiveNavigation } from "../_components/perspective-navigation";
import { DiagramFreshness } from "../_components/diagram-freshness";
import { GatesVisualSection } from './visual-section';

export default async function GatesPage() {
  const gates = EOS_KNOWLEDGE_MODEL.gates;
  const gatePrinciple = gates.gatePrinciple || 'N/A';
  const allGates = gates.gates || [];

  return (
    <div>
      <PageHeader
        kicker="Know · Gates"
        title="Governance & Assurance — Bagaimana Execution Diatur"
        subtitle="Authority adalah batas kewenangan. Gates adalah titik pemeriksaan assurance, bukan blocker permanen."
      />

      <PerspectiveNavigation />

      <DiagramFreshness
        source="EOS_KNOWLEDGE_MODEL.gates"
        version="1.0.0"
        lastVerified={new Date().toISOString().split('T')[0] || ''}
        status="fresh"
      />

      <GatesVisualSection />

      <Section eyebrow="Gate Principle" title="Prinsip Dasar Governance">
        <div className="p-5 bg-neutral-900/30 border border-neutral-800 rounded-lg">
          <p className="text-sm text-neutral-300 leading-relaxed">{gatePrinciple}</p>
        </div>
      </Section>

      <Section eyebrow="Gate Status" title="Kemajuan Verifikasi Gate">
        <div className="grid gap-3">
          {allGates.map((gate: any) => (
            <SectionCard key={gate.id}>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-neutral-200">{gate.name}</h4>
                  <p className="text-xs text-neutral-400 mt-1">{gate.description}</p>
                </div>
                <StatusBadge status={gate.status} />
              </div>
            </SectionCard>
          ))}
        </div>
      </Section>
    </div>
  );
}