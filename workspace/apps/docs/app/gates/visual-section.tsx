import fs from 'fs';
import path from 'path';
import { Section } from '../_components/section';

export async function GatesVisualSection() {
  let authorityBoundariesSvg = '';
  let authorityBoundariesMmd = '';
  let gateSequenceMmd = '';
  let assuranceConditionsMmd = '';
  
  try {
    const svgPath = path.join(process.cwd(), 'workspace/apps/docs/app/gates/authority-boundaries.svg');
    authorityBoundariesSvg = fs.readFileSync(svgPath, 'utf8');
    
    const mmdPath = path.join(process.cwd(), 'workspace/apps/docs/app/gates/authority-boundaries.mmd');
    authorityBoundariesMmd = fs.readFileSync(mmdPath, 'utf8');
    
    const sequencePath = path.join(process.cwd(), 'workspace/apps/docs/app/gates/gate-sequence.mmd');
    gateSequenceMmd = fs.readFileSync(sequencePath, 'utf8');
    
    const assurancePath = path.join(process.cwd(), 'workspace/apps/docs/app/gates/assurance-conditions.mmd');
    assuranceConditionsMmd = fs.readFileSync(assurancePath, 'utf8');
  } catch (e) {
    console.log('Gates diagrams not found');
  }

  return (
    <>
      <Section eyebrow="Visual Intelligence" title="Authority Boundary & Gate Flow">
        {authorityBoundariesSvg ? (
          <div className="bg-neutral-950 border border-neutral-800 p-5 rounded-lg overflow-x-auto">
            <div 
              className="w-full flex justify-center"
              dangerouslySetInnerHTML={{ __html: authorityBoundariesSvg }}
            />
          </div>
        ) : (
          <div className="bg-neutral-950 border border-neutral-800 p-5 rounded-lg overflow-x-auto">
            <pre className="text-red-400/90 font-mono text-[11.5px] leading-6">
              {authorityBoundariesMmd}
            </pre>
          </div>
        )}
        <div className="mt-3 p-3 bg-neutral-900/50 border border-neutral-800 rounded-lg">
          <p className="text-xs text-neutral-400">
            <strong>Visual Intelligence Status:</strong> P5.3 Governance Visual Interface — Diagram menunjukkan alur pemeriksaan batas kewenangan, evaluasi kebijakan, persetujuan gate, verifikasi assurance, dan kondisi pelepasan.
          </p>
        </div>
      </Section>

      <Section eyebrow="Gate Sequence" title="Alur Interaksi Gate System">
        <div className="bg-neutral-950 border border-neutral-800 p-5 rounded-lg overflow-x-auto">
          <pre className="text-violet-400/90 font-mono text-[11px] leading-5">
            {gateSequenceMmd}
          </pre>
        </div>
        <div className="mt-3 p-3 bg-neutral-900/50 border border-neutral-800 rounded-lg">
          <p className="text-xs text-neutral-400">
            Diagram sequence menunjukkan interaksi antara Requester, Gate System, Authority, Evidence Ledger, dan Execution System. Gates bukanlah blocker permanen — mereka adalah titik pemeriksaan assurance.
          </p>
        </div>
      </Section>

      <Section eyebrow="Assurance Conditions" title="Kriteria Keberhasilan Gate">
        <div className="bg-neutral-950 border border-neutral-800 p-5 rounded-lg overflow-x-auto">
          <pre className="text-emerald-400/90 font-mono text-[11px] leading-5">
            {assuranceConditionsMmd}
          </pre>
        </div>
        <div className="mt-3 p-3 bg-neutral-900/50 border border-neutral-800 rounded-lg">
          <p className="text-xs text-neutral-400">
            Semua kondisi gate harus terpenuhi secara independen: akurasi sumber, validasi dependensi, kepatuhan kontrak, keamanan, dan kelengkapan bukti. Tidak ada satu kondisi pun yang cukup sendirian.
          </p>
        </div>
      </Section>
    </>
  );
}