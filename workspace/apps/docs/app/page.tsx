import Link from "next/link";
import { getCapabilityRegistry, getCertificationSummary, getEvidenceReconAudit } from "./_lib/registry-client";
import { StatusBadge } from "./_components/status-badge";
import { Section, SectionCard, LabeledRow } from "./_components/section";
import { PageHeader } from "./_components/navigation";
import { LearningPaths } from "./_components/learning-paths";
import { AdoptionValidation } from "./_components/adoption-validation";

export default function OverviewPage() {
  const registry = getCapabilityRegistry();
  const summary = getCertificationSummary();
  const audit = getEvidenceReconAudit();

  const totalCapabilities = summary.totalCapabilities || 0;
  const proven = summary.proven || 0;
  const reusePercentage = summary.reuse_percentage || 0;
  const implementing = summary.implementing || 0;
  const partial = summary.partial || 0;
  const locked = summary.locked || 0;
  const unverified = summary.unverified || 0;
  const totalEvidence = audit.total_evidence || 0;
  const provenEvidence = audit.proven_evidence || 0;
  const pendingEvidence = audit.pending_evidence || 0;

  return (
    <div>
      <PageHeader
        kicker="Know · Overview"
        title="EOS Knowledge Interface — Production Status"
        subtitle="Real-time evidence-based status of the Enterprise Operating System"
      />

      <Section eyebrow="System Status" title="Overall System Health">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <SectionCard className="border-emerald-900/50 bg-emerald-950/10">
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Total Capabilities</p>
            <p className="text-emerald-300 font-bold text-xl">{totalCapabilities}</p>
          </SectionCard>
          <SectionCard className="border-sky-900/50 bg-sky-950/10">
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Proven Capabilities</p>
            <p className="text-sky-300 font-bold text-xl">{proven}</p>
          </SectionCard>
          <SectionCard className="border-purple-900/50 bg-purple-950/10">
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Reuse Percentage</p>
            <p className="text-purple-300 font-bold text-xl">{reusePercentage}%</p>
          </SectionCard>
          <SectionCard className="border-amber-900/50 bg-amber-950/10">
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Evidence Coverage</p>
            <p className="text-amber-300 font-bold text-xl">{audit.reuse_percentage}%</p>
          </SectionCard>
        </div>
      </Section>

      <Section eyebrow="Capability Status" title="Capability Lifecycle Breakdown">
        <div className="grid sm:grid-cols-3 gap-3">
          <SectionCard>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-white">Proven</p>
              <StatusBadge status="✅ PROVEN" />
            </div>
            <p className="text-2xl font-bold text-emerald-300">{proven}</p>
          </SectionCard>
          <SectionCard>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-white">Implementing</p>
              <StatusBadge status="🔓 IMPLEMENTING" />
            </div>
            <p className="text-2xl font-bold text-sky-300">{implementing}</p>
          </SectionCard>
          <SectionCard>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-white">Partial</p>
              <StatusBadge status="🔶 PARTIAL" />
            </div>
            <p className="text-2xl font-bold text-amber-300">{partial}</p>
          </SectionCard>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          <SectionCard>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-white">Locked</p>
              <StatusBadge status="🔒 LOCKED" />
            </div>
            <p className="text-2xl font-bold text-red-300">{locked}</p>
          </SectionCard>
          <SectionCard>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-white">Unverified</p>
              <StatusBadge status="⚪ UNVERIFIED" />
            </div>
            <p className="text-2xl font-bold text-neutral-300">{unverified}</p>
          </SectionCard>
        </div>
      </Section>

      <Section eyebrow="Evidence Status" title="Evidence Registry Overview">
        <div className="grid sm:grid-cols-3 gap-3">
          <SectionCard>
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Total Evidence</p>
            <p className="text-xl font-bold text-white">{totalEvidence}</p>
          </SectionCard>
          <SectionCard>
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Proven Evidence</p>
            <p className="text-xl font-bold text-emerald-300">{provenEvidence}</p>
          </SectionCard>
          <SectionCard>
            <p className="text-xs font-mono uppercase text-neutral-500 mb-1">Pending Evidence</p>
            <p className="text-xl font-bold text-amber-300">{pendingEvidence}</p>
          </SectionCard>
        </div>
      </Section>

      <Section eyebrow="Knowledge Domains" title="Navigate by Purpose">
        <div className="grid sm:grid-cols-2 gap-4">
          <SectionCard className="border-sky-900/50 bg-sky-950/10">
            <h3 className="font-bold text-sky-300 text-lg mb-3">Understand</h3>
            <div className="space-y-2">
              <Link href="/architecture" className="block p-2 rounded hover:bg-sky-900/20 transition-colors">
                <p className="text-sm font-medium text-white">Architecture</p>
                <p className="text-xs text-neutral-400">Prinsip desain dan batasan sistem</p>
              </Link>
              <Link href="/map" className="block p-2 rounded hover:bg-sky-900/20 transition-colors">
                <p className="text-sm font-medium text-white">Architecture Map</p>
                <p className="text-xs text-neutral-400">Peta hubungan antar domain</p>
              </Link>
              <Link href="/state" className="block p-2 rounded hover:bg-sky-900/20 transition-colors">
                <p className="text-sm font-medium text-white">System State</p>
                <p className="text-xs text-neutral-400">Status operasional saat ini</p>
              </Link>
            </div>
          </SectionCard>

          <SectionCard className="border-violet-900/50 bg-violet-950/10">
            <h3 className="font-bold text-violet-300 text-lg mb-3">Explore</h3>
            <div className="space-y-2">
              <Link href="/capabilities" className="block p-2 rounded hover:bg-violet-900/20 transition-colors">
                <p className="text-sm font-medium text-white">Capabilities</p>
                <p className="text-xs text-neutral-400">{totalCapabilities} kemampuan terdaftar</p>
              </Link>
              <Link href="/procedures" className="block p-2 rounded hover:bg-violet-900/20 transition-colors">
                <p className="text-sm font-medium text-white">Procedures</p>
                <p className="text-xs text-neutral-400">Prosedur kerja terdefinisi</p>
              </Link>
              <Link href="/surfaces" className="block p-2 rounded hover:bg-violet-900/20 transition-colors">
                <p className="text-sm font-medium text-white">Surfaces</p>
                <p className="text-xs text-neutral-400">Antarmuka pengguna</p>
              </Link>
            </div>
          </SectionCard>

          <SectionCard className="border-emerald-900/50 bg-emerald-950/10">
            <h3 className="font-bold text-emerald-300 text-lg mb-3">Execute</h3>
            <div className="space-y-2">
              <Link href="/execution" className="block p-2 rounded hover:bg-emerald-900/20 transition-colors">
                <p className="text-sm font-medium text-white">Execution Guide</p>
                <p className="text-xs text-neutral-400">Panduan langkah demi langkah</p>
              </Link>
            </div>
          </SectionCard>

          <SectionCard className="border-amber-900/50 bg-amber-950/10">
            <h3 className="font-bold text-amber-300 text-lg mb-3">Assure</h3>
            <div className="space-y-2">
              <Link href="/evidence" className="block p-2 rounded hover:bg-amber-900/20 transition-colors">
                <p className="text-sm font-medium text-white">Evidence</p>
                <p className="text-xs text-neutral-400">{totalEvidence} bukti terverifikasi</p>
              </Link>
              <Link href="/gates" className="block p-2 rounded hover:bg-amber-900/20 transition-colors">
                <p className="text-sm font-medium text-white">Gates</p>
                <p className="text-xs text-neutral-400">Gerbang persetujuan dan verifikasi</p>
              </Link>
            </div>
          </SectionCard>
        </div>
      </Section>

      <LearningPaths />

      <AdoptionValidation />
    </div>
  );
}