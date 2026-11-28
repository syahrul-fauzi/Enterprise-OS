export interface DataSourceInfo {
  source: string;
  lastUpdated: string;
  confidence: number;
  verified?: boolean;
  registryPath?: string;
  generatedAt?: string;
  fallbackSource?: string;
}

export interface RuntimeState {
  scope?: string;
  activeGate?: string;
  lifecycle?: string;
  mode?: string;
  dataSource: DataSourceInfo;
}

export interface Gate {
  order?: number;
  name?: string;
  status?: string;
  dependency?: string;
  lockedAreas?: string[];
  designNote?: string;
}

export interface GateStatusReport {
  gatePrinciple?: string;
  phase?: {
    current?: string;
    gate_c1_framework_status?: string;
    science_kernel_status?: string;
  };
  science_kernel?: {
    status?: string;
  };
  governance_platform?: {
    constitution?: {
      status?: string;
      law_profile?: string;
    };
    dependency_graph?: {
      status?: string;
      dependency_cycles?: number;
      boundary_violations?: number;
    };
  };
  gates?: Gate[];
  dataSource: DataSourceInfo;
}

export interface Surface {
  id?: string;
  name?: string;
  type?: string;
  status?: string;
  routes?: string[];
}

export interface SurfacesReport {
  sharedIdentityPlan?: string;
  surfaces?: Surface[];
  dataSource: DataSourceInfo;
}

export interface EvidenceRecommendation {
  priority?: string;
  description?: string;
}

export interface EvidenceReconAuditReport {
  reuse_percentage?: number;
  total_capabilities?: number;
  proven_capabilities?: number;
  pending_evidence?: number;
  findings?: {
    existing_capabilities_found?: string[];
    missing_capabilities?: string[];
  };
  recommendations?: EvidenceRecommendation[];
  work_id?: string;
  recon_completed_at?: string;
  total_evidence?: number;
  proven_evidence?: number;
  pending_evidence_count?: number;
  dataSource: DataSourceInfo;
}

export interface EvidenceProducer {
  name?: string;
  evidence_count?: number;
  status?: string;
}

export interface EvidenceProducerConvergenceReport {
  summary?: {
    producer_count?: number;
    evidence_count?: number;
    convergence_percentage?: number;
  };
  producers?: EvidenceProducer[];
  dataSource: DataSourceInfo;
}

export interface Capability {
  id?: string;
  name?: string;
  status?: string;
  stability?: string;
  certificationStatus?: string;
  dependencyValid?: boolean;
}

export interface CapabilityRegistryReport {
  total?: number;
  core?: number;
  reusable?: number;
  experimental?: number;
  proven?: number;
  pending?: number;
  capabilities?: Capability[];
  dataSource: DataSourceInfo;
}

export interface CertificationSummary {
  overall_status?: string;
  compliance?: number;
  audit_date?: string;
  totalCapabilities?: number;
  coreCapabilities?: number;
  reusableCapabilities?: number;
  experimentalCapabilities?: number;
  withOwner?: number;
  ownerMissing?: number;
  proven?: number;
  implementing?: number;
  partial?: number;
  locked?: number;
  unverified?: number;
  reuse_percentage?: number;
  total_evidence?: number;
  proven_evidence?: number;
  pending_evidence?: number;
  certificationStatus?: string;
  dependencyValid?: boolean;
  dataSource: DataSourceInfo;
}

export interface Procedure {
  id?: string;
  name?: string;
  status?: string;
  contractPath?: string;
  implementationPath?: string;
  inputs?: string[];
  outputs?: string[];
  steps?: any[];
}

export interface ProceduresReport {
  total?: number;
  active?: any[];
  completed?: number;
  procedures?: Procedure[];
  procedurePrinciple?: string;
  dataSource: DataSourceInfo;
}

export interface EvidenceItem {
  id?: string;
}