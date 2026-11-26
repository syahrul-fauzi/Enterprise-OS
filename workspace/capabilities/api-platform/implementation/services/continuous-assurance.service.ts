import { EvidenceService } from '../utils/acaas-evidence.utils.js';

export interface WorkContinuityVerification {
  readonly work_id: string;
  readonly pre_state_hash: string;
  readonly post_state_hash: string;
  readonly continuity_confidence: number;
  readonly verification_timestamp_utc: string;
}

export interface AuthorityBoundaryVerification {
  readonly capability_id: string;
  readonly required_authority: string;
  readonly actual_authority: string;
  readonly boundary_compliant: boolean;
  readonly verification_timestamp_utc: string;
}

export interface ProvenanceChainVerification {
  readonly invocation_id: string;
  readonly expected_provenance: string[];
  readonly actual_provenance: string[];
  readonly provenance_complete: boolean;
  readonly verification_timestamp_utc: string;
}

export interface RegressionDetectionResult {
  readonly capability_id: string;
  readonly baseline_behavior_hash: string;
  readonly current_behavior_hash: string;
  readonly regression_detected: boolean;
  readonly regression_details: string | null;
  readonly detection_timestamp_utc: string;
}

export class ContinuousAssuranceService {
  private readonly evidenceService: EvidenceService;

  constructor(evidenceService: EvidenceService) {
    this.evidenceService = evidenceService;
  }

  async verifyWorkContinuity(
    workId: string,
    preStateHash: string,
    postStateHash: string
  ): Promise<WorkContinuityVerification> {
    const continuityConfidence = preStateHash === postStateHash ? 1.0 : 0.0;
    const verificationTimestamp = new Date().toISOString();
    
    await this.evidenceService.recordRuntimeInvocation({
      service_name: 'ContinuousAssuranceService',
      method_name: 'verifyWorkContinuity',
      invocation_id: `continuity-${workId}-${verificationTimestamp}`,
      parameters: { workId, preStateHash, postStateHash },
      result: { continuity_confidence: continuityConfidence },
      timestamp_utc: verificationTimestamp,
    });

    return {
      work_id: workId,
      pre_state_hash: preStateHash,
      post_state_hash: postStateHash,
      continuity_confidence: continuityConfidence,
      verification_timestamp_utc: verificationTimestamp,
    };
  }

  async verifyAuthorityBoundary(
    capabilityId: string,
    requiredAuthority: string,
    actualAuthority: string
  ): Promise<AuthorityBoundaryVerification> {
    const boundaryCompliant = requiredAuthority === actualAuthority;
    const verificationTimestamp = new Date().toISOString();
    
    await this.evidenceService.recordRuntimeInvocation({
      service_name: 'ContinuousAssuranceService',
      method_name: 'verifyAuthorityBoundary',
      invocation_id: `authority-${capabilityId}-${verificationTimestamp}`,
      parameters: { capabilityId, requiredAuthority, actualAuthority },
      result: { boundary_compliant: boundaryCompliant },
      timestamp_utc: verificationTimestamp,
    });

    return {
      capability_id: capabilityId,
      required_authority: requiredAuthority,
      actual_authority: actualAuthority,
      boundary_compliant: boundaryCompliant,
      verification_timestamp_utc: verificationTimestamp,
    };
  }

  async verifyProvenanceChain(
    invocationId: string,
    expectedProvenance: string[],
    actualProvenance: string[]
  ): Promise<ProvenanceChainVerification> {
    const provenanceComplete = JSON.stringify(expectedProvenance.sort()) === JSON.stringify(actualProvenance.sort());
    const verificationTimestamp = new Date().toISOString();
    
    await this.evidenceService.recordRuntimeInvocation({
      service_name: 'ContinuousAssuranceService',
      method_name: 'verifyProvenanceChain',
      invocation_id: `provenance-${invocationId}-${verificationTimestamp}`,
      parameters: { invocationId, expectedProvenance, actualProvenance },
      result: { provenance_complete: provenanceComplete },
      timestamp_utc: verificationTimestamp,
    });

    return {
      invocation_id: invocationId,
      expected_provenance: expectedProvenance,
      actual_provenance: actualProvenance,
      provenance_complete: provenanceComplete,
      verification_timestamp_utc: verificationTimestamp,
    };
  }

  async detectRegression(
    capabilityId: string,
    baselineBehaviorHash: string,
    currentBehaviorHash: string
  ): Promise<RegressionDetectionResult> {
    const regressionDetected = baselineBehaviorHash !== currentBehaviorHash;
    const regressionDetails = regressionDetected 
      ? `Behavior hash mismatch: baseline ${baselineBehaviorHash} vs current ${currentBehaviorHash}`
      : null;
    const detectionTimestamp = new Date().toISOString();
    
    await this.evidenceService.recordRuntimeInvocation({
      service_name: 'ContinuousAssuranceService',
      method_name: 'detectRegression',
      invocation_id: `regression-${capabilityId}-${detectionTimestamp}`,
      parameters: { capabilityId, baselineBehaviorHash, currentBehaviorHash },
      result: { regression_detected: regressionDetected, regression_details: regressionDetails },
      timestamp_utc: detectionTimestamp,
    });

    return {
      capability_id: capabilityId,
      baseline_behavior_hash: baselineBehaviorHash,
      current_behavior_hash: currentBehaviorHash,
      regression_detected: regressionDetected,
      regression_details: regressionDetails,
      detection_timestamp_utc: detectionTimestamp,
    };
  }
}