'use client';

import Link from 'next/link';
import { getCapabilityRegistry, getProceduresData, getSurfacesData, getEvidenceProducerConvergence, getGateStatus } from '../_lib/registry-client';
import { PageHeader } from '../_components/navigation';
import { DataSourceBadge } from '../_components/data-source-badge';
import { Section, SectionCard } from '../_components/section';

export default function MapPage() {
  const capabilitiesData = getCapabilityRegistry();
  const proceduresData = getProceduresData();
  const surfacesData = getSurfacesData();
  const gatesData = getGateStatus();

  const capabilities = capabilitiesData.capabilities || [];
  const procedures = proceduresData.active || [];
  const surfaces = surfacesData.surfaces || [];
  const gates = gatesData.gates || [];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <PageHeader
          kicker="Explore · Knowledge Map"
          title="Architecture Map"
          subtitle="Visualisasi hubungan antar seluruh domain knowledge EOS"
        />
        <Link href="/" className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-200 transition-colors">
          ← Kembali ke Beranda
        </Link>
      </div>

      <DataSourceBadge dataSource={capabilitiesData.dataSource} />

      <Section eyebrow="Overview" title="Domain Knowledge EOS">
        <SectionCard>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-lg border border-sky-800 bg-sky-900/20">
              <h3 className="font-bold text-sky-300 text-lg mb-2">Capabilities</h3>
              <p className="text-3xl font-bold text-white">{capabilities.length}</p>
              <p className="text-sm text-neutral-400 mt-1">Kemampuan terdaftar</p>
            </div>
            <div className="p-4 rounded-lg border border-emerald-800 bg-emerald-900/20">
              <h3 className="font-bold text-emerald-300 text-lg mb-2">Procedures</h3>
              <p className="text-3xl font-bold text-white">{procedures.length}</p>
              <p className="text-sm text-neutral-400 mt-1">Prosedur aktif</p>
            </div>
            <div className="p-4 rounded-lg border border-violet-800 bg-violet-900/20">
              <h3 className="font-bold text-violet-300 text-lg mb-2">Surfaces</h3>
              <p className="text-3xl font-bold text-white">{surfaces.length}</p>
              <p className="text-sm text-neutral-400 mt-1">Surface experience</p>
            </div>
            <div className="p-4 rounded-lg border border-amber-800 bg-amber-900/20">
              <h3 className="font-bold text-amber-300 text-lg mb-2">Evidence</h3>
              <p className="text-3xl font-bold text-white">0</p>
              <p className="text-sm text-neutral-400 mt-1">Bukti verifikasi</p>
            </div>
            <div className="p-4 rounded-lg border border-rose-800 bg-rose-900/20">
              <h3 className="font-bold text-rose-300 text-lg mb-2">Gates</h3>
              <p className="text-3xl font-bold text-white">{gates.length}</p>
              <p className="text-sm text-neutral-400 mt-1">Gerbang otorisasi</p>
            </div>
          </div>
        </SectionCard>
      </Section>

      <Section eyebrow="Relationships" title="Peta Hubungan Antar Domain">
        <SectionCard>
          <div className="space-y-6">
            <div className="p-4 rounded-lg border border-neutral-800 bg-neutral-900/30">
              <h4 className="font-semibold text-white mb-4">Surface → Procedure</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {surfaces.map((surface: any, idx: number) => {
                  const calledProcedures = procedures.filter((p: any) => 
                    (surface.routes || []).some((route: string) => route.includes(p.id))
                  );
                  return (
                    <div key={idx} className="p-3 rounded-lg bg-neutral-800/30 border border-neutral-800">
                      <p className="font-mono text-sm text-violet-300 mb-2">{surface.name || surface.id}</p>
                      <div className="flex flex-wrap gap-2">
                        {calledProcedures.length === 0 ? (
                          <span className="text-xs text-neutral-500">Tidak memanggil prosedur</span>
                        ) : (
                          calledProcedures.map((p: any, i: number) => (
                            <Link key={i} href={`/procedures/${p.id}`} className="px-2 py-1 text-xs bg-emerald-900/40 text-emerald-300 rounded hover:bg-emerald-900/60 transition-colors">
                              {p.name || p.id}
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>



            <div className="p-4 rounded-lg border border-neutral-800 bg-neutral-900/30">
              <h4 className="font-semibold text-white mb-4">Gate → Capability</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {gates.map((gate: any, idx: number) => {
                  const provenCaps = capabilities.filter((cap: any) => 
                    (cap.gates || []).includes(gate.id) && cap.status === 'proven'
                  );
                  const pendingCaps = capabilities.filter((cap: any) => 
                    (cap.gates || []).includes(gate.id) && cap.status !== 'proven'
                  );
                  return (
                    <div key={idx} className="p-3 rounded-lg bg-neutral-800/30 border border-neutral-800">
                      <p className="font-mono text-sm text-rose-300 mb-2">{gate.name || gate.id}</p>
                      <div className="flex flex-wrap gap-2">
                        {provenCaps.map((cap: any, i: number) => (
                          <Link key={i} href={`/capabilities/${cap.id}`} className="px-2 py-1 text-xs bg-emerald-900/40 text-emerald-300 rounded hover:bg-emerald-900/60 transition-colors">
                            {cap.name || cap.id} ✓
                          </Link>
                        ))}
                        {pendingCaps.map((cap: any, i: number) => (
                          <Link key={i} href={`/capabilities/${cap.id}`} className="px-2 py-1 text-xs bg-amber-900/40 text-amber-300 rounded hover:bg-amber-900/60 transition-colors">
                            {cap.name || cap.id} ⏳
                          </Link>
                        ))}
                        {provenCaps.length === 0 && pendingCaps.length === 0 && (
                          <span className="text-xs text-neutral-500">Tidak ada capability terkait</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </SectionCard>
      </Section>
    </div>
  );
}