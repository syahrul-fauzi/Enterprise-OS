import { assert } from "chai";
import { ObservabilityReliabilityService } from "../capabilities/api-platform/implementation/services/observability-reliability.service";
import { EvidenceService } from "../capabilities/api-platform/implementation/utils/acaas-evidence.utils";

const evidenceService = new EvidenceService();
const observabilityService = new ObservabilityReliabilityService(evidenceService);

describe("P0-02: Telemetry Source Integration", () => {
  it("P0-02-TEST-1: Observability service can record and retrieve error rate metrics", () => {
    observabilityService.recordErrorRateMetric("test-capability", 5, 1000);
    const errorRateMetrics = observabilityService.getErrorRateMetrics("test-capability");
    
    assert.isArray(errorRateMetrics);
    assert.equal(errorRateMetrics.length, 1);
    const errorRateMetric = errorRateMetrics[0]!;
    assert.equal(errorRateMetric.capability_id, "test-capability");
    assert.equal(errorRateMetric.error_count, 5);
    assert.equal(errorRateMetric.total_requests, 1000);
    assert.equal(errorRateMetric.error_rate, 0.005);
    assert.isString(errorRateMetric.window_start_utc);
    assert.isString(errorRateMetric.window_end_utc);
  });

  it("P0-02-TEST-2: Observability service can record and retrieve latency metrics", () => {
    observabilityService.recordLatencyMetric("test-capability", 45, 78, 120, 62);
    const latencyMetrics = observabilityService.getLatencyMetrics("test-capability");
    
    assert.isArray(latencyMetrics);
    assert.equal(latencyMetrics.length, 1);
    const latencyMetric = latencyMetrics[0]!;
    assert.equal(latencyMetric.capability_id, "test-capability");
    assert.equal(latencyMetric.p50_latency_ms, 45);
    assert.equal(latencyMetric.p95_latency_ms, 78);
    assert.equal(latencyMetric.p99_latency_ms, 120);
    assert.equal(latencyMetric.average_latency_ms, 62);
    assert.isString(latencyMetric.window_start_utc);
    assert.isString(latencyMetric.window_end_utc);
  });

  it("P0-02-TEST-3: Observability service can record and retrieve availability metrics", () => {
    observabilityService.recordAvailabilityMetric("test-capability", 99.99, 0, 3600);
    const availabilityMetrics = observabilityService.getAvailabilityMetrics("test-capability");
    
    assert.isArray(availabilityMetrics);
    assert.equal(availabilityMetrics.length, 1);
    const availabilityMetric = availabilityMetrics[0]!;
    assert.equal(availabilityMetric.capability_id, "test-capability");
    assert.equal(availabilityMetric.uptime_percentage, 99.99);
    assert.equal(availabilityMetric.downtime_seconds, 0);
    assert.equal(availabilityMetric.total_window_seconds, 3600);
    assert.isString(availabilityMetric.window_start_utc);
    assert.isString(availabilityMetric.window_end_utc);
  });

  it("P0-02-TEST-4: Observability service calculates correct reliability status", () => {
    observabilityService.recordErrorRateMetric("test-capability", 2, 1000);
    observabilityService.recordLatencyMetric("test-capability", 45, 78, 120, 62);
    observabilityService.recordAvailabilityMetric("test-capability", 99.99, 0, 3600);
    
    const reliabilityStatus = observabilityService.getCurrentReliabilityStatus("test-capability");
    
    assert.equal(reliabilityStatus.error_rate, 0.002);
    assert.equal(reliabilityStatus.p95_latency_ms, 78);
    assert.equal(reliabilityStatus.uptime_percentage, 99.99);
    assert.equal(reliabilityStatus.status, "HEALTHY");
  });

  it("P0-02-TEST-5: Observability service correctly identifies degraded status", () => {
    observabilityService.recordErrorRateMetric("test-capability-degraded", 60, 1000);
    observabilityService.recordLatencyMetric("test-capability-degraded", 200, 1500, 3000, 800);
    observabilityService.recordAvailabilityMetric("test-capability-degraded", 99.5, 180, 3600);
    
    const reliabilityStatus = observabilityService.getCurrentReliabilityStatus("test-capability-degraded");
    
    assert.equal(reliabilityStatus.error_rate, 0.06);
    assert.equal(reliabilityStatus.p95_latency_ms, 1500);
    assert.equal(reliabilityStatus.uptime_percentage, 99.5);
    assert.equal(reliabilityStatus.status, "DEGRADED");
  });

  it("P0-02-TEST-6: Observability service correctly identifies unhealthy status", () => {
    observabilityService.recordErrorRateMetric("test-capability-unhealthy", 150, 1000);
    observabilityService.recordLatencyMetric("test-capability-unhealthy", 500, 6000, 10000, 4000);
    observabilityService.recordAvailabilityMetric("test-capability-unhealthy", 98.5, 540, 3600);
    
    const reliabilityStatus = observabilityService.getCurrentReliabilityStatus("test-capability-unhealthy");
    
    assert.equal(reliabilityStatus.error_rate, 0.15);
    assert.equal(reliabilityStatus.p95_latency_ms, 6000);
    assert.equal(reliabilityStatus.uptime_percentage, 98.5);
    assert.equal(reliabilityStatus.status, "UNHEALTHY");
  });
});