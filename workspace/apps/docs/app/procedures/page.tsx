'use client';

import { useState } from 'react';
import Link from "next/link";
import { getProceduresData } from "../_lib/registry-client";
import { StatusBadge } from "../_components/status-badge";
import { DataSourceBadge } from "../_components/data-source-badge";
import { Section, SectionCard, LabeledRow } from "../_components/section";
import { PageHeader } from "../_components/navigation";
import type { Procedure } from "../_lib/types";

export default function ProceduresPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const proc = getProceduresData();
  const { dataSource } = proc;
  const allProcedures = Array.isArray(proc.active) ? proc.active : [];
  const filteredProcedures = allProcedures.filter((p: any) => 
    (p.id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );
  const prepare = filteredProcedures[0] as Procedure | undefined;

  const procedurePrinciple = proc.procedurePrinciple || 'N/A';
  const total = proc.total || 0;
  const completed = proc.completed || 0;

  return (
    <div>
      <PageHeader
        kicker="Know · Procedures"
        title="Procedure Layer — Orkestrasi Murni, Zero Domain Logic"
        subtitle="Procedure = komposisi Capability calls. Setiap assess* delegasikan 100% ke Capability yang sesuai. AI hanya conditional branch."
      />

      <DataSourceBadge dataSource={dataSource} />

      <Section eyebrow="Principle" title="Hukum Prosedur (tidak bisa dilanggar)">
        <SectionCard className="border-emerald-900/50">
          <p className="text-neutral-200 leading-relaxed">{procedurePrinciple}</p>
          <p className="text-xs text-neutral-500 mt-3">
            Pelanggaran = architectural drift. Jika procedure mengandung if/else yang
            memutuskan validitas requirement (bukan hanya orkestrasi), itu bug arsitektur.
          </p>
        </SectionCard>
      </Section>

      {prepare && (
        <Section eyebrow="Active" title={`Procedure Aktif: ${prepare.name}`}>
          <div className="grid lg:grid-cols-2 gap-4 mb-5">
            <SectionCard>
              <div className="flex items-center justify-between mb-3">
                <Link href={`/procedures/${prepare.id}`} className="text-sky-400 hover:text-sky-300 font-bold text-lg">
              {prepare.name}
            </Link>
                <StatusBadge status={prepare.status || 'pending'} />
              </div>
              <LabeledRow
                label="Contract"
                value={<code className="text-xs text-sky-300">{((prepare as any).contractPath || 'N/A')}</code>}
              />
              <LabeledRow
                label="Implementation"
                value={<code className="text-xs text-sky-300">{((prepare as any).implementationPath || 'N/A')}</code>}
              />
            </SectionCard>
            <SectionCard>
              <h4 className="font-semibold text-white mb-2">Inputs (PrepareReleaseInput)</h4>
              <ul className="space-y-1">
                {((prepare as any).inputs || []).map((i: string, idx: number) => (
                  <li
                    key={idx}
                    className="text-sm text-neutral-300 px-3 py-1.5 rounded bg-neutral-950/60 border border-neutral-800"
                  >
                    <code className="text-emerald-400">{i}</code>
                  </li>
                ))}
              </ul>
              <h4 className="font-semibold text-white mb-2 mt-4">Outputs (PrepareReleaseOutput)</h4>
              <ul className="space-y-1 max-h-52 overflow-y-auto pr-1">
                {((prepare as any).outputs || []).map((o: string, idx: number) => (
                  <li
                    key={idx}
                    className="text-sm text-neutral-300 px-3 py-1.5 rounded bg-neutral-950/60 border border-neutral-800"
                  >
                    <code className="text-sky-400">{o}</code>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>
        </Section>
      )}

      {prepare && (
        <Section eyebrow="Step Execution" title="6 Steps Orkestrasi — Masing-Masing Delegasi Jelas">
          <ol className="space-y-3">
            {((prepare as any).steps || []).map((s: any, i: number) => {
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
                      <h4 className="font-semibold text-white">{s.name || 'N/A'}</h4>
                    </div>
                    <StatusBadge status={s.status || 'pending'} />
                  </div>
                  <p className="text-sm text-neutral-300 mb-3">{s.description || 'N/A'}</p>
                  {s.delegation && (
                    <div className="text-xs text-neutral-500">
                      Delegasi ke: <code className="text-sky-300">{s.delegation}</code>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </Section>
      )}

      <Section eyebrow="Inventory" title="Daftar Semua Procedure">
        <div className="p-5 rounded-xl border border-neutral-800 bg-neutral-900/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-neutral-400">Semua Prosedur</h3>
            <input
              type="text"
              placeholder="Cari procedure..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-1.5 bg-neutral-800 border border-neutral-700 rounded-lg text-sm text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-sky-600"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-800">
                  <th className="py-2 pr-3 font-mono text-xs text-left">ID</th>
                  <th className="py-2 pr-3 font-mono text-xs text-left">Nama</th>
                  <th className="py-2 pr-3 font-mono text-xs text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredProcedures.map((p: any, idx: number) => (
                  <tr key={p.id || idx} className="border-b border-neutral-800/50 hover:bg-neutral-900/40">
                    <td className="py-2 pr-3 font-mono text-neutral-200">
                      <Link href={`/procedures/${p.id}`} className="text-sky-400 hover:text-sky-300">
                        {p.id || 'N/A'}
                      </Link>
                    </td>
                    <td className="py-2 pr-3 text-neutral-300">
                      <Link href={`/procedures/${p.id}`} className="text-sky-400 hover:text-sky-300">
                        {p.name || 'N/A'}
                      </Link>
                    </td>
                    <td className="py-2 pr-3">
                      <StatusBadge status={p.status || 'pending'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>
    </div>
  );
}