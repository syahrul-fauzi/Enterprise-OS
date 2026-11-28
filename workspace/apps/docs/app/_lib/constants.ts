import type {
  CapabilityRegistryReport,
  CertificationSummary,
  EvidenceReconAuditReport,
  GateStatusReport,
  ProceduresReport,
  RuntimeState,
  SurfacesReport,
  EvidenceProducerConvergenceReport,
  DataSourceInfo
} from './types';

const STATIC_DATA_SOURCE: DataSourceInfo = {
  source: 'static',
  lastUpdated: new Date().toISOString(),
  confidence: 0.5,
  verified: false,
  fallbackSource: 'EOS_KNOWLEDGE_MODEL static fallback'
};

export const STATUS = {
  PROVEN: 'proven',
  IN_PROGRESS: 'in_progress',
  PENDING: 'pending',
  ACTIVE: 'active',
  COMPLETED: 'completed'
} as const;

export const EOS_KNOWLEDGE_MODEL = {
  capabilities: {
    registry: {
      total: 0,
      core: 0,
      reusable: 0,
      experimental: 0,
      proven: 0,
      pending: 0,
      capabilities: [],
      dataSource: STATIC_DATA_SOURCE
    } as CapabilityRegistryReport,
    certification: {
      totalCapabilities: 0,
      coreCapabilities: 0,
      reusableCapabilities: 0,
      experimentalCapabilities: 0,
      withOwner: 0,
      ownerMissing: 0,
      certificationStatus: 'pending',
      dependencyValid: false,
      overall_status: 'pending',
      compliance: 0,
      audit_date: new Date().toISOString(),
      dataSource: STATIC_DATA_SOURCE
    } as CertificationSummary
  },
  evidence: {
    reconAudit: {
      reuse_percentage: 0,
      total_capabilities: 0,
      proven_capabilities: 0,
      pending_evidence: 0,
      findings: {
        existing_capabilities_found: [],
        missing_capabilities: []
      },
      recommendations: [],
      dataSource: STATIC_DATA_SOURCE
    } as EvidenceReconAuditReport,
    provenRequirements: []
  },
  gates: {
    dataSource: STATIC_DATA_SOURCE,
    gatePrinciple: 'Setiap gate bergantung pada bukti gate sebelumnya. Tidak bisa melompati gate.',
    phase: {
      current: 'Gate 2 — Execution Identity',
      gate_c1_framework_status: 'pending',
      science_kernel_status: 'pending'
    },
    science_kernel: {
      status: 'pending'
    },
    governance_platform: {
      constitution: {
        status: 'pending',
        law_profile: 'default'
      },
      dependency_graph: {
        status: 'pending',
        dependency_cycles: 0,
        boundary_violations: 0
      }
    },
    gates: []
  } as GateStatusReport,
  procedures: {
    dataSource: STATIC_DATA_SOURCE,
    procedurePrinciple: 'Setiap procedure memiliki kontrak input/output yang jelas.',
    active: [],
    total: 0,
    completed: 0,
    procedures: []
  } as ProceduresReport,
  runtime: {
    state: {
      dataSource: STATIC_DATA_SOURCE,
      scope: 'N/A',
      lifecycle: 'N/A',
      activeGate: 'N/A',
      mode: 'static'
    } as RuntimeState
  },
  surfaces: {
    dataSource: STATIC_DATA_SOURCE,
    sharedIdentityPlan: 'Saat ini baru terbukti: Workspace dan Chat memiliki input/output shape procedure yang identik.',
    surfaces: []
  } as SurfacesReport
};