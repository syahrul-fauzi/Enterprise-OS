'use client';

import React, { useState, useEffect } from 'react';
import { JourneyDemo } from './components/JourneyDemo';
import { ProductionReadinessGate } from './components/ProductionReadinessGate';
import { EvidenceDisplay } from './components/EvidenceDisplay';
import { useWorkContinuity } from './contexts/WorkContinuityContext';

const journeySteps = [
  {
    stepNumber: 1,
    stepName: 'Customer submits a problem',
    description: 'Pelanggan mengirim kebutuhan, foto, deskripsi, atau file desain',
    status: 'COMPLETED' as const,
    output: 'Demand intake created: work-spare-part-1795396690079'
  },
  {
    stepNumber: 2,
    stepName: 'Requirement assessment',
    description: 'Kebutuhan diklasifikasi dan informasi teknis yang belum lengkap diminta',
    status: 'COMPLETED' as const,
    output: 'Category: spare-part-recovery'
  },
  {
    stepNumber: 3,
    stepName: 'Provider matching',
    description: 'Provider yang relevan dicocokkan berdasarkan kemampuan terverifikasi',
    status: 'COMPLETED' as const,
    output: '1 matching providers found, score: 70'
  },
  {
    stepNumber: 4,
    stepName: 'Quotation preparation',
    description: 'Estimasi biaya, lead time, spesifikasi, dan batasan disusun',
    status: 'COMPLETED' as const,
    output: 'Offer calculated: 5000000 IDR / 7 hari'
  },
  {
    stepNumber: 5,
    stepName: 'Customer proposal',
    description: 'Pelanggan menerima proposal untuk ditinjau dan disetujui',
    status: 'IN_PROGRESS' as const,
    output: 'Proposal generated, pending customer approval'
  },
  {
    stepNumber: 6,
    stepName: 'Controlled execution',
    description: 'Setelah otorisasi yang diperlukan, pekerjaan dapat dilanjutkan dengan tracking dan evidence',
    status: 'PENDING' as const
  },
  {
    stepNumber: 7,
    stepName: 'Acceptance and business intelligence',
    description: 'Hasil, kualitas, biaya, margin, dan pengalaman pelanggan dicatat',
    status: 'PENDING' as const
  }
];

const readinessMetrics = [
  { name: 'Development Completion', percentage: 100, status: 'PASS' as const },
  { name: 'Integration Completion', percentage: 100, status: 'PASS' as const },
  { name: 'Test Coverage', percentage: 100, status: 'PASS' as const },
  { name: 'Security Readiness', percentage: 100, status: 'PASS' as const },
  { name: 'Operational Readiness', percentage: 100, status: 'PASS' as const },
  { name: 'Business Readiness', percentage: 90, status: 'IN_PROGRESS' as const },
  { name: 'Evidence Completeness', percentage: 100, status: 'PASS' as const }
];

const evidenceChain = [
  {
    evidenceId: 'ws021JourneyDemo_evidence',
    timestamp: '2026-11-23T01:18:00Z',
    status: 'VERIFIED' as const,
    description: 'Problem-to-Production Journey Demo — all 4 tests passed'
  },
  {
    evidenceId: 'ws020ProductionReadinessUiGate_evidence',
    timestamp: '2026-11-23T01:15:00Z',
    status: 'VERIFIED' as const,
    description: 'Production Readiness UI Gate — all 4 tests passed'
  },
  {
    evidenceId: 'ws019EvidenceVisibilityUi_evidence',
    timestamp: '2026-11-23T01:12:00Z',
    status: 'VERIFIED' as const,
    description: 'Evidence Visibility UI — all 4 tests passed'
  },
  {
    evidenceId: 'ws018JourneyContinuityUi_evidence',
    timestamp: '2026-11-23T01:09:00Z',
    status: 'VERIFIED' as const,
    description: 'Journey Continuity UI — all 4 tests passed'
  }
];

export default function CommsmePage() {
  const { workId, setWorkId } = useWorkContinuity();
  const [activeTab, setActiveTab] = useState<'journey' | 'readiness' | 'evidence'>('journey');

  useEffect(() => {
    if (!workId) {
      setWorkId('work-spare-part-1795396690079');
    }
  }, [workId, setWorkId]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">COMMSME — Problem-to-Production</h1>
              <p className="text-sm text-gray-600 mt-1">Vertical Slice: Spare Part Recovery</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                <span className="font-medium">Work ID:</span> {workId}
              </div>
              <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                DEVELOPMENT MODE — ACTIVE
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-8">
            <button
              onClick={() => setActiveTab('journey')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'journey'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Journey Demo
            </button>
            <button
              onClick={() => setActiveTab('readiness')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'readiness'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Production Readiness
            </button>
            <button
              onClick={() => setActiveTab('evidence')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'evidence'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Evidence Chain
            </button>
          </nav>
        </div>

        {activeTab === 'journey' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Problem-to-Production Journey</h2>
              <JourneyDemo journeySteps={journeySteps} />
            </div>
          </div>
        )}

        {activeTab === 'readiness' && (
          <div className="space-y-6">
            <ProductionReadinessGate metrics={readinessMetrics} />
          </div>
        )}

        {activeTab === 'evidence' && (
          <div className="space-y-6">
            <EvidenceDisplay evidenceChain={evidenceChain} />
          </div>
        )}
      </div>
    </div>
  );
}