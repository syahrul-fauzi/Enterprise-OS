import { getRuntimeState } from "../_lib/registry-client";
import { StatusBadge } from "../_components/status-badge";
import { Section, SectionCard, LabeledRow } from "../_components/section";
import { PageHeader } from "../_components/navigation";
import { DataSourceBadge } from "../_components/data-source-badge";

export default function StatePage() {
  const st = getRuntimeState();
  const { dataSource } = st;

  const scope = st.scope || 'N/A';
  const lifecycle = st.lifecycle || 'N/A';
  const activeGate = st.activeGate || 'N/A';

  return (
    <div>
      <PageHeader
        kicker="Know · State"
        title="Runtime State — Prosedur Execution Continuity"
        subtitle="State machine dari execution runtime. Tidak ada state yang diubah tanpa bukti."
      />

      <DataSourceBadge dataSource={dataSource} />

      <Section eyebrow="Current State" title="Runtime Execution State">
        <div className="grid sm:grid-cols-3 gap-3">
          <SectionCard>
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Scope</p>
            <p className="text-sky-300 font-bold text-lg">{scope}</p>
          </SectionCard>
          <SectionCard>
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Lifecycle</p>
            <p className="text-emerald-300 font-bold text-lg">{lifecycle}</p>
          </SectionCard>
          <SectionCard>
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Active Gate</p>
            <StatusBadge status={activeGate} />
          </SectionCard>
        </div>
      </Section>

      <Section eyebrow="State Principle" title="Hukum State (tidak bisa berubah tanpa bukti)">
        <SectionCard className="border-sky-900/50 bg-sky-950/10">
          <p className="text-neutral-200 leading-relaxed">
            State hanya berubah ketika ada bukti yang lengkap. Setiap transisi state harus memiliki
            audit trail yang jelas. Tidak ada state yang berubah secara otomatis tanpa konfirmasi bukti.
          </p>
        </SectionCard>
      </Section>
    </div>
  );
}