import { describe, it, expect, beforeEach } from "vitest";
import { FACEOperationalAssuranceService } from "./face-operational-assurance.service";
import { EvidenceService } from "@capabilities/governance-evidence";
import { OperationalOwnershipService } from "@capabilities/governance-evidence";

describe("FACEOperationalAssuranceService", () => {
  let evidenceService: EvidenceService;
  let operationalOwnershipService: OperationalOwnershipService;
  let assuranceService: FACEOperationalAssuranceService;

  beforeEach(() => {
    evidenceService = new EvidenceService();
    operationalOwnershipService = new OperationalOwnershipService();
    assuranceService = new FACEOperationalAssuranceService(evidenceService, operationalOwnershipService);
  });

  it("should register and retrieve FACE configuration", () => {
    const config = {
      face_id: "FACE-1",
      face_version: "1.0.0",
      cohort: "COHORT-A",
      status: "ACTIVE" as const,
      rollout_percentage: 50,
      assigned_at_utc: new Date().toISOString(),
    };

    assuranceService.registerFACEConfiguration(config);
    const retrieved = assuranceService.getFACEConfiguration("FACE-1");

    expect(retrieved).toEqual(config);
  });

  it("should return undefined for non-existent FACE configuration", () => {
    const retrieved = assuranceService.getFACEConfiguration("NON_EXISTENT");
    expect(retrieved).toBeUndefined();
  });

  it("should record and list rollout events", () => {
    const event = {
      event_id: "EVENT-001",
      face_id: "FACE-1",
      event_type: "ROLLOUT_START" as const,
      previous_percentage: 0,
      new_percentage: 25,
      timestamp_utc: new Date().toISOString(),
      evidence_hash: "test-hash",
    };

    assuranceService.recordRolloutEvent(event);
    const events = assuranceService.listRolloutEvents("FACE-1");

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual(event);
  });

  it("should return rollout status for registered FACE", () => {
    const config = {
      face_id: "FACE-1",
      face_version: "1.0.0",
      cohort: "COHORT-A",
      status: "ACTIVE" as const,
      rollout_percentage: 50,
      assigned_at_utc: new Date().toISOString(),
    };

    assuranceService.registerFACEConfiguration(config);
    const status = assuranceService.getRolloutStatus("FACE-1");

    expect(status.current_percentage).toBe(50);
    expect(status.status).toBe("ACTIVE");
  });

  it("should return NOT_REGISTERED status for non-existent FACE", () => {
    const status = assuranceService.getRolloutStatus("NON_EXISTENT");
    expect(status.current_percentage).toBe(0);
    expect(status.status).toBe("NOT_REGISTERED");
  });
});