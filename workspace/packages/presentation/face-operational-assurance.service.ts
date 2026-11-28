import { EvidenceService } from "@capabilities/governance-evidence";
import { OperationalOwnershipService } from "@capabilities/governance-evidence";

export interface FACEConfiguration {
  readonly face_id: string;
  readonly face_version: string;
  readonly cohort: string;
  readonly status: "ACTIVE" | "INACTIVE" | "ROLLOUT_IN_PROGRESS";
  readonly rollout_percentage: number;
  readonly assigned_at_utc: string;
}

export interface CohortIsolationTestResult {
  readonly test_id: string;
  readonly face_1_config: FACEConfiguration;
  readonly face_2_config: FACEConfiguration;
  readonly isolation_score: number;
  readonly continuity_score: number;
  readonly evidence_hash: string;
  readonly test_timestamp_utc: string;
}

export interface FACERolloutEvent {
  readonly event_id: string;
  readonly face_id: string;
  readonly event_type: "ROLLOUT_START" | "ROLLOUT_PROGRESS" | "ROLLOUT_COMPLETE" | "ROLLOUT_FAILURE";
  readonly previous_percentage: number;
  readonly new_percentage: number;
  readonly timestamp_utc: string;
  readonly evidence_hash: string;
}

export class FACEOperationalAssuranceService {
  private readonly evidenceService: EvidenceService;
  private readonly operationalOwnershipService: OperationalOwnershipService;
  private readonly faceConfigurations: Map<string, FACEConfiguration>;
  private readonly rolloutEvents: FACERolloutEvent[];

  constructor(
    evidenceService: EvidenceService,
    operationalOwnershipService: OperationalOwnershipService
  ) {
    this.evidenceService = evidenceService;
    this.operationalOwnershipService = operationalOwnershipService;
    this.faceConfigurations = new Map();
    this.rolloutEvents = [];
  }

  public registerFACEConfiguration(config: FACEConfiguration): void {
    this.faceConfigurations.set(config.face_id, config);
    this.evidenceService.recordRuntimeInvocation({
      capability_id: "FACE-OPERATIONAL-ASSURANCE",
      operation: "REGISTER_FACE_CONFIGURATION",
      parameters: { face_id: config.face_id, cohort: config.cohort },
      timestamp_utc: new Date().toISOString(),
    });
  }

  public getFACEConfiguration(faceId: string): FACEConfiguration | undefined {
    return this.faceConfigurations.get(faceId);
  }

  public async testCohortIsolation(face1Id: string, face2Id: string): Promise<CohortIsolationTestResult> {
    const face1 = this.faceConfigurations.get(face1Id);
    const face2 = this.faceConfigurations.get(face2Id);

    if (!face1 || !face2) {
      throw new Error("FACE configurations not found");
    }

    const isolationScore = this.calculateIsolationScore(face1, face2);
    const continuityScore = await this.verifyWorkContinuity(face1, face2);
    const evidenceHash = this.evidenceService.generateEvidenceHash({
      face1_config: face1,
      face2_config: face2,
      isolation_score: isolationScore,
      continuity_score: continuityScore,
    });

    const testResult: CohortIsolationTestResult = {
      test_id: `COHORT-TEST-${Date.now()}`,
      face_1_config: face1,
      face_2_config: face2,
      isolation_score: isolationScore,
      continuity_score: continuityScore,
      evidence_hash: evidenceHash,
      test_timestamp_utc: new Date().toISOString(),
    };

    this.evidenceService.recordRuntimeInvocation({
      capability_id: "FACE-OPERATIONAL-ASSURANCE",
      operation: "COHORT_ISOLATION_TEST",
      parameters: { test_id: testResult.test_id, isolation_score: isolationScore, continuity_score: continuityScore },
      timestamp_utc: new Date().toISOString(),
      evidence_hash: evidenceHash,
    });

    return testResult;
  }

  public recordRolloutEvent(event: FACERolloutEvent): void {
    this.rolloutEvents.push(event);
    this.evidenceService.recordRuntimeInvocation({
      capability_id: "FACE-OPERATIONAL-ASSURANCE",
      operation: "FACE_ROLLOUT_EVENT",
      parameters: {
        event_id: event.event_id,
        face_id: event.face_id,
        event_type: event.event_type,
        previous_percentage: event.previous_percentage,
        new_percentage: event.new_percentage,
      },
      timestamp_utc: event.timestamp_utc,
      evidence_hash: event.evidence_hash,
    });
  }

  public listRolloutEvents(faceId?: string): FACERolloutEvent[] {
    if (faceId) {
      return this.rolloutEvents.filter(event => event.face_id === faceId);
    }
    return [...this.rolloutEvents];
  }

  public getRolloutStatus(faceId: string): { current_percentage: number; status: string } {
    const config = this.faceConfigurations.get(faceId);
    if (!config) {
      return { current_percentage: 0, status: "NOT_REGISTERED" };
    }
    return {
      current_percentage: config.rollout_percentage,
      status: config.status,
    };
  }

  private calculateIsolationScore(face1: FACEConfiguration, face2: FACEConfiguration): number {
    if (face1.cohort !== face2.cohort) {
      return 1.0;
    }
    return 0.0;
  }

  private async verifyWorkContinuity(face1: FACEConfiguration, face2: FACEConfiguration): Promise<number> {
    const continuityCheck = await this.evidenceService.verifyEvidenceChain({
      source_face: face1.face_id,
      target_face: face2.face_id,
    });
    return continuityCheck ? 1.0 : 0.0;
  }
}