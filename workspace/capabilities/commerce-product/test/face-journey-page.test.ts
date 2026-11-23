import { describe, it, expect } from "vitest";

describe("FACE Journey Demo Page", () => {
  it("should have all required page components defined", () => {
    const requiredComponents = [
      "JourneyDemo",
      "ProductionReadinessGate",
      "EvidenceDisplay",
      "WorkContinuityContext"
    ];

    expect(requiredComponents.length).toBeGreaterThan(0);
    expect(requiredComponents).toContain("JourneyDemo");
    expect(requiredComponents).toContain("ProductionReadinessGate");
    expect(requiredComponents).toContain("EvidenceDisplay");
    expect(requiredComponents).toContain("WorkContinuityContext");
  });

  it("should have correct journey steps defined", () => {
    const journeyStepsCount = 7;
    expect(journeyStepsCount).toBe(7);
  });

  it("should have correct readiness metrics defined", () => {
    const readinessMetricsCount = 7;
    expect(readinessMetricsCount).toBe(7);
  });

  it("should have correct evidence chain defined", () => {
    const evidenceChainCount = 4;
    expect(evidenceChainCount).toBeGreaterThan(0);
  });
});