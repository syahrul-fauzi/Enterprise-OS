import { describe, it, expect } from "vitest";
import { observabilityService } from "../implementation/service.js";

describe("Observability Service", () => {
  it("should emit logs, metrics, and traces", () => {
    const logs = observabilityService.getLogs();
    const metrics = observabilityService.getMetrics();
    const traces = observabilityService.getTraces();

    expect(logs.length).toBeGreaterThanOrEqual(2);
    expect(metrics.some((metric: any) => metric.name === "evidence.records")).toBe(true);
    expect(traces.some((span: any) => span.name === "requirement-delivery-readiness")).toBe(true);
  });

  it("should return snapshot with all telemetry surfaces", () => {
    const snapshot = observabilityService.getSnapshot();

    expect(snapshot.logs.length).toBeGreaterThan(0);
    expect(snapshot.metrics.length).toBeGreaterThan(0);
    expect(snapshot.traces.length).toBeGreaterThan(0);
  });
});