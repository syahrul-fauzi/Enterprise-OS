'use client';

import { useState } from 'react';
import { getEvidenceReconAudit, getEvidenceProducerConvergence } from '../_lib/registry-client';
import { DataSourceBadge } from '../_components/data-source-badge';
import Link from 'next/link';

export default function EvidencePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const reconAudit = getEvidenceReconAudit();
  const producerReport = getEvidenceProducerConvergence();
  
  const reusePercentage = reconAudit.reuse_percentage || 0;
  const totalCapabilities = reconAudit.total_capabilities || 0;
  const provenCapabilities = reconAudit.proven_capabilities || 0;
  const pendingEvidence = reconAudit.pending_evidence || 0;
  const findings = reconAudit.findings || { existing_capabilities_found: [], missing_capabilities: [] };
  const allExistingCapabilities = findings.existing_capabilities_found || [];
  const allMissingCapabilities = findings.missing_capabilities || [];
  const filteredExistingCapabilities = allExistingCapabilities.filter((id: string) => 
    id.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredMissingCapabilities = allMissingCapabilities.filter((id: string) => 
    id.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const recommendations = reconAudit.recommendations || [];
  
  const producerSummary = producerReport.summary || { producer_count: 0, evidence_count: 0, convergence_percentage: 0 };
  const producers = producerReport.producers || [];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">Evidence Recon & Audit</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Inventori bukti, kesesuaian producer, dan gap evidence
          </p>
        </div>
        <Link href="/" className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-200 transition-colors">
          ← Kembali ke Overview
        </Link>
      </div>

      <DataSourceBadge dataSource={reconAudit.dataSource} />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/30">
          <p className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-2">Reuse %</p>
          <p className="text-3xl font-bold text-neutral-100">{reusePercentage}%</p>
        </div>
        <div className="p-4 rounded-xl border border-emerald-800/50 bg-emerald-950/10">
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-500 mb-2">Proven</p>
          <p className="text-3xl font-bold text-emerald-300">{provenCapabilities}</p>
        </div>
        <div className="p-4 rounded-xl border border-amber-800/50 bg-amber-950/10">
          <p className="text-xs font-mono uppercase tracking-wider text-amber-500 mb-2">Pending</p>
          <p className="text-3xl font-bold text-amber-300">{pendingEvidence}</p>
        </div>
        <div className="p-4 rounded-xl border border-sky-800/50 bg-sky-950/10">
          <p className="text-xs font-mono uppercase tracking-wider text-sky-500 mb-2">Producer Convergence</p>
          <p className="text-3xl font-bold text-sky-300">{producerSummary.convergence_percentage}%</p>
        </div>
      </div>

      <div className="p-5 rounded-xl border border-neutral-800 bg-neutral-900/30 space-y-3">
        <h3 className="text-sm font-mono uppercase tracking-wider text-neutral-400">Producer Convergence</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <div className="flex justify-between">
            <span className="text-neutral-400">Jumlah Producer</span>
            <span className="text-neutral-200 font-mono">{producerSummary.producer_count}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-400">Total Evidence</span>
            <span className="text-neutral-200 font-mono">{producerSummary.evidence_count}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-400">Konvergensi</span>
            <span className="text-neutral-200 font-mono">{producerSummary.convergence_percentage}%</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {producers.map((producer: any, idx: number) => (
            <div key={idx} className="p-3 rounded-lg bg-neutral-800/30 border border-neutral-800">
              <p className="font-mono text-sm text-neutral-200">{producer.name || 'unknown'}</p>
              <p className="text-xs text-neutral-400 mt-1">{producer.evidence_count || 0} evidence</p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-xl border border-neutral-800 bg-neutral-900/30 space-y-3">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-mono uppercase tracking-wider text-neutral-400">Findings</h3>
          <input
            type="text"
            placeholder="Cari evidence..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-1.5 bg-neutral-800 border border-neutral-700 rounded-lg text-sm text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-sky-600"
          />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono text-emerald-400">Existing Capabilities Found ({filteredExistingCapabilities.length})</p>
          {filteredExistingCapabilities.map((id: string, i: number) => (
            <Link key={i} href={`/evidence/${id}`} className="block p-2 rounded bg-emerald-900/20 border border-emerald-800/50 text-sm font-mono text-emerald-300 hover:bg-emerald-900/30 transition-colors">
              {id}
            </Link>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono text-amber-400">Missing Capabilities ({filteredMissingCapabilities.length})</p>
          {filteredMissingCapabilities.map((id: string, i: number) => (
            <Link key={i} href={`/evidence/${id}`} className="block p-2 rounded bg-amber-900/20 border border-amber-800/50 text-sm font-mono text-amber-300 hover:bg-amber-900/30 transition-colors">
              {id}
            </Link>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-xl border border-neutral-800 bg-neutral-900/30 space-y-3">
        <h3 className="text-sm font-mono uppercase tracking-wider text-neutral-400">Recommendations</h3>
        {recommendations.length === 0 ? (
          <p className="text-sm text-neutral-500">Tidak ada rekomendasi saat ini</p>
        ) : (
          <ul className="space-y-2">
            {recommendations.map((rec: any, i: number) => (
              <li key={i} className="p-2 rounded bg-sky-900/20 border border-sky-800/50 text-sm text-sky-300">
                {rec.description || rec}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}