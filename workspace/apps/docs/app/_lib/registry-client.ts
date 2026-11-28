import type {
  CapabilityRegistryReport,
  CertificationSummary,
  EvidenceReconAuditReport,
  GateStatusReport,
  ProceduresReport,
  RuntimeState,
  SurfacesReport,
  EvidenceProducerConvergenceReport,
  EvidenceItem,
  DataSourceInfo
} from './types';
import { EOS_KNOWLEDGE_MODEL } from './constants';

const STATIC_DATA_SOURCE: DataSourceInfo = {
  source: 'static',
  lastUpdated: new Date().toISOString(),
  confidence: 0.5,
  verified: false,
  fallbackSource: 'EOS_KNOWLEDGE_MODEL static fallback'
};

export function getCapabilityRegistry(): CapabilityRegistryReport {
  return EOS_KNOWLEDGE_MODEL.capabilities.registry;
}

export function getCertificationSummary(): CertificationSummary {
  return EOS_KNOWLEDGE_MODEL.capabilities.certification;
}

export function getEvidenceReconAudit(): EvidenceReconAuditReport {
  return EOS_KNOWLEDGE_MODEL.evidence.reconAudit;
}

export function getGateStatus(): GateStatusReport {
  return EOS_KNOWLEDGE_MODEL.gates;
}

export function getProceduresData(): ProceduresReport {
  return EOS_KNOWLEDGE_MODEL.procedures;
}

export function getRuntimeState(): RuntimeState {
  return EOS_KNOWLEDGE_MODEL.runtime.state;
}

export function getSurfacesData(): SurfacesReport {
  return EOS_KNOWLEDGE_MODEL.surfaces;
}

export function getEvidenceProducerConvergence(): EvidenceProducerConvergenceReport {
  const evidence = EOS_KNOWLEDGE_MODEL.evidence.provenRequirements || [];
  const producers = new Map<string, number>();
  
  evidence.forEach((e: EvidenceItem) => {
    const producer = (e.id || '').split('-')[0] || 'unknown';
    producers.set(producer, (producers.get(producer) || 0) + 1);
  });
  
  return {
    dataSource: STATIC_DATA_SOURCE,
    summary: {
      producer_count: producers.size,
      evidence_count: evidence.length,
      convergence_percentage: producers.size > 0 ? Math.round((producers.size / evidence.length) * 100) : 0
    },
    producers: Array.from(producers.entries()).map(([name, count]) => ({
      name,
      evidence_count: count,
      status: 'verified'
    }))
  };
}