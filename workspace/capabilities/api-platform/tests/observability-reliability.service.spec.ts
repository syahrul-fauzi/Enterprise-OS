import { describe, it, expect, beforeEach } from "vitest";
import { ObservabilityReliabilityService } from "../implementation/services/observability-reliability.service";
import { EvidenceService } from "@capabilities/governance-evidence";

describe("ObservabilityReliabilityService", () => {
  let evidenceService: EvidenceService;
  let reliabilityService: ObservabilityReliabilityService;

  beforeEach(() => {
    evidenceService = new EvidenceService();
    reliabilityService = new ObservabilityReliabilityService(evidenceService);
  });

  it("should record and retrieve error rate metrics", () => {
    reliabilityService.recordErrorRateMetric("test-capability", 5, 100);
    const metrics = reliabilityService.getErrorRateMetrics("test-capability");

    expect(metrics).toHaveLength(1);
    expect(metrics[0].error_rate).toBe(0.05);
    expect(metrics[0].capability_id).toBe("test-capability");
  });

  it("should record and retrieve latency metrics", () => {
    reliabilityService.recordLatencyMetric("test-capability", 100, 200, 500, 150);
    const metrics = reliabilityService.getLatencyMetrics("test-capability");

    expect(metrics).toHaveLength(1);
    expect(metrics[0].p50_latency_ms).toBe(100);
    expect(metrics[0].p95_latency_ms).toBe(200);
    expect(metrics[0].capability_id).toBe("test-capability");
  });

  it("should record and retrieve availability metrics", () => {
    reliabilityService.recordAvailabilityMetric("test-capability", 99.9, 36, 36000);
    const metrics = reliabilityService.getAvailabilityMetrics("test-capability");

    expect(metrics).toHaveLength(1);
    expect(metrics[0].uptime_percentage).toBe(99.9);
    expect(metrics[0].capability_id).toBe("test-capability");
  });

  it("should return HEALTHY status for normal metrics", () => {
    reliabilityService.recordErrorRateMetric("test-capability", 1, 1000);
    reliabilityService.recordLatencyMetric("test-capability", 50, 100, 200, 75);
    reliabilityService.recordAvailabilityMetric("test-capability", 99.99, 3.6, 36000);

    const status = reliabilityService.getCurrentReliabilityStatus("test-capability");
    expect(status.status).toBe("HEALTHY");
  });

  it("should return DEGRADED status for elevated metrics", () => {
    reliabilityService.recordErrorRateMetric("test-capability", 6, 100);
    reliabilityService.recordLatencyMetric("test-capability", 500, 1500, 3000, 1000);
    reliabilityService.recordAvailabilityMetric("test-capability", 99.8, 72, 36000);

    const status = reliabilityService.getCurrentReliabilityStatus("test-capability");
    expect(status.status).toBe("DEGRADED");
  });

  it("should return UNHEALTHY status for critical metrics", () => {
    reliabilityService.recordErrorRateMetric("test-capability", 15, 100);
    reliabilityService.recordLatencyMetric("test-capability", 2000, 6000, 10000, 4000);
    reliabilityService.recordAvailabilityMetric("test-capability", 98.5, 540, 36000);

    const status = reliabilityService.getCurrentReliabilityStatus("test-capability");
    expect(status.status).toBe("UNHEALTHY");
  });
});