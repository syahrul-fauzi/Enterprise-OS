import { describe, it, assert } from 'vitest';
import { ObservabilityReliabilityService } from '../implementation/services/observability-reliability.service.js';
import { EvidenceService } from '../implementation/utils/acaas-evidence.utils.js';

const evidenceService = new EvidenceService();
const observabilityService = new ObservabilityReliabilityService(evidenceService);

describe("P0-02: Telemetry Source Integration", () => {
  it("P0-02-TEST-1: Observability service can record and retrieve error rate metrics", () => {
    observabilityService.recordErrorRateMetric("test-capability", 5, 1000);
    const errorRateMetrics = observabilityService.getErrorRateMetrics("test-capability");
    assert.equal(errorRateMetrics.length, 1);
    assert.equal(errorRateMetrics[0].error_count, 5);
    assert.equal(errorRateMetrics[0].total_requests, 1000);
    assert.equal(errorRateMetrics[0].error_rate, 0.005);
  });

  it("P0-02-TEST-2: Observability service can record and retrieve latency metrics", () => {
    observabilityService.recordLatencyMetric("test-capability", 45, 78, 120, 62);
    const latencyMetrics = observabilityService.getLatencyMetrics("test-capability");
    assert.equal(latencyMetrics.length, 1);
    assert.equal(latencyMetrics[0].p50_latency_ms, 45);
    assert.equal(latencyMetrics[0].p95_latency_ms, 78);
    assert.equal(latencyMetrics[0].p99_latency_ms, 120);
    assert.equal(latencyMetrics[0].average_latency_ms, 62);
  });

  it("P0-02-TEST-3: Observability service can record and retrieve availability metrics", () => {
    observabilityService.recordAvailabilityMetric("test-capability", 99.99, 0, 3600);
    const availabilityMetrics = observabilityService.getAvailabilityMetrics("test-capability");
    assert.equal(availabilityMetrics.length, 1);
    assert.equal(availabilityMetrics[0].uptime_percentage, 99.99);
    assert.equal(availabilityMetrics[0].downtime_seconds, 0);
    assert.equal(availabilityMetrics[0].total_window_seconds, 3600);
  });

  it("P0-02-TEST-4: Observability service calculates correct reliability status for healthy service", () => {
    observabilityService.recordErrorRateMetric("test-capability-healthy", 2, 1000);
    observabilityService.recordLatencyMetric("test-capability-healthy", 45, 78, 120, 62);
    observabilityService.recordAvailabilityMetric("test-capability-healthy", 99.99, 0, 3600);
    const reliabilityStatus = observabilityService.getCurrentReliabilityStatus("test-capability-healthy");
    assert.equal(reliabilityStatus.status, "HEALTHY");
    assert.isBelow(reliabilityStatus.error_rate, 0.01);
    assert.isBelow(reliabilityStatus.p95_latency_ms, 100);
    assert.isAbove(reliabilityStatus.uptime_percentage, 99.9);
  });

  it("P0-02-TEST-5: Observability service correctly identifies degraded service status", () => {
    observabilityService.recordErrorRateMetric("test-capability-degraded", 60, 1000);
    observabilityService.recordLatencyMetric("test-capability-degraded", 200, 1500, 3000, 800);
    observabilityService.recordAvailabilityMetric("test-capability-degraded", 99.5, 18, 3600);
    const reliabilityStatus = observabilityService.getCurrentReliabilityStatus("test-capability-degraded");
    assert.equal(reliabilityStatus.status, "DEGRADED");
    assert.isAbove(reliabilityStatus.error_rate, 0.05);
    assert.isAbove(reliabilityStatus.p95_latency_ms, 1000);
    assert.isBelow(reliabilityStatus.uptime_percentage, 99.9);
  });

  it("P0-02-TEST-6: Observability service correctly identifies unhealthy service status", () => {
    observabilityService.recordErrorRateMetric("test-capability-unhealthy", 150, 1000);
    observabilityService.recordLatencyMetric("test-capability-unhealthy", 500, 6000, 10000, 4000);
    observabilityService.recordAvailabilityMetric("test-capability-unhealthy", 98.5, 540, 3600);
    const reliabilityStatus = observabilityService.getCurrentReliabilityStatus("test-capability-unhealthy");
    assert.equal(reliabilityStatus.status, "UNHEALTHY");
    assert.isAbove(reliabilityStatus.error_rate, 0.1);
    assert.isAbove(reliabilityStatus.p95_latency_ms, 5000);
    assert.isBelow(reliabilityStatus.uptime_percentage, 99);
  });
});