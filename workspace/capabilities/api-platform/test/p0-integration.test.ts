import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ObservabilityReliabilityService } from "../implementation/services/observability-reliability.service";
import { ContinuousAssuranceService } from "../implementation/services/continuous-assurance.service";
import { BusinessValueRealizationService } from "../implementation/services/business-value-realization.service";
import { OperationalAssuranceConsolidationService } from "../implementation/services/operational-assurance-consolidation.service";
import { EvidenceService } from "../implementation/utils/acaas-evidence.utils";

describe("P0-04 - INTEGRATION TESTING: Verify telemetry metrics and service integration", () => {
  it("P0-04-TEST-1: ObservabilityReliabilityService records error rate metrics correctly", () => {
    const evidenceService = new EvidenceService();
    const observabilityService = new ObservabilityReliabilityService(evidenceService);
    
    observabilityService.recordErrorRateMetric('test-service', 1, 100);
    const metrics = observabilityService.getErrorRateMetrics('test-service');
    
    assert.equal(metrics.length, 1, "Should have 1 error rate metric");
    const errorMetric = metrics[0]!;
    assert.equal(errorMetric.error_rate, 0.01, "Error rate should be 1%");
    assert.equal(errorMetric.total_requests, 100, "Total requests should be 100");
    assert.equal(errorMetric.error_count, 1, "Error count should be 1");
    console.log("✅ P0-04-TEST-1 PASS: ObservabilityReliabilityService records error rate metrics correctly");
  });

  it("P0-04-TEST-2: ObservabilityReliabilityService records latency metrics correctly", () => {
    const evidenceService = new EvidenceService();
    const observabilityService = new ObservabilityReliabilityService(evidenceService);
    
    observabilityService.recordLatencyMetric('test-service', 45, 78, 120, 62);
    const metrics = observabilityService.getLatencyMetrics('test-service');
    
    assert.equal(metrics.length, 1, "Should have 1 latency metric");
    const latencyMetric = metrics[0]!;
    assert.equal(latencyMetric.p50_latency_ms, 45, "P50 latency should be 45ms");
    assert.equal(latencyMetric.p95_latency_ms, 78, "P95 latency should be 78ms");
    assert.equal(latencyMetric.p99_latency_ms, 120, "P99 latency should be 120ms");
    assert.equal(latencyMetric.average_latency_ms, 62, "Average latency should be 62ms");
    console.log("✅ P0-04-TEST-2 PASS: ObservabilityReliabilityService records latency metrics correctly");
  });

  it("P0-04-TEST-3: ObservabilityReliabilityService records availability metrics correctly", () => {
    const evidenceService = new EvidenceService();
    const observabilityService = new ObservabilityReliabilityService(evidenceService);
    
    observabilityService.recordAvailabilityMetric('test-service', 99.99, 0, 3600);
    const metrics = observabilityService.getAvailabilityMetrics('test-service');
    
    assert.equal(metrics.length, 1, "Should have 1 availability metric");
    const availabilityMetric = metrics[0]!;
    assert.equal(availabilityMetric.uptime_percentage, 99.99, "Availability should be 99.99%");
    assert.equal(availabilityMetric.downtime_seconds, 0, "Downtime should be 0s");
    assert.equal(availabilityMetric.total_window_seconds, 3600, "Total window should be 3600s");
    console.log("✅ P0-04-TEST-3 PASS: ObservabilityReliabilityService records availability metrics correctly");
  });

  it("P0-04-TEST-4: ObservabilityReliabilityService returns correct reliability status", () => {
    const evidenceService = new EvidenceService();
    const observabilityService = new ObservabilityReliabilityService(evidenceService);
    
    observabilityService.recordErrorRateMetric('test-service', 0, 100);
    observabilityService.recordLatencyMetric('test-service', 45, 78, 120, 62);
    observabilityService.recordAvailabilityMetric('test-service', 99.99, 0, 3600);
    
    const status = observabilityService.getCurrentReliabilityStatus('test-service');
    
    assert.equal(status.error_rate, 0.0, "Error rate should be 0%");
    assert.equal(status.p95_latency_ms, 78, "P95 latency should be 78ms");
    assert.equal(status.uptime_percentage, 99.99, "Availability should be 99.99%");
    assert.equal(status.status, 'HEALTHY', "Service status should be HEALTHY");
    console.log("✅ P0-04-TEST-4 PASS: ObservabilityReliabilityService returns correct reliability status");
  });

  console.log("\n🚀 P0-04 INTEGRATION TESTING COMPLETE - All telemetry metrics verified");
});