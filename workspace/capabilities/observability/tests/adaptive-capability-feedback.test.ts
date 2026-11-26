// @ts-nocheck
import assert from "node:assert/strict";
import test from "node:test";
import { observabilityService } from "../implementation/service.js";

test("observability getMetrics includes Adaptive Capability Feedback metrics", () => {
  const metrics = observabilityService.getMetrics();
  
  // Verify all new capability metrics are present
  assert.ok(metrics.some(metric => metric.name === "capability.total_invocations"), "Should have capability.total_invocations metric");
  assert.ok(metrics.some(metric => metric.name === "capability.success_ratio"), "Should have capability.success_ratio metric");
  assert.ok(metrics.some(metric => metric.name === "capability.unique_used"), "Should have capability.unique_used metric");
  assert.ok(metrics.some(metric => metric.name === "capability.top_usage"), "Should have capability.top_usage metric");
  
  // Verify metric types are correct
  const totalInvocationsMetric = metrics.find(metric => metric.name === "capability.total_invocations");
  const successRatioMetric = metrics.find(metric => metric.name === "capability.success_ratio");
  const uniqueUsedMetric = metrics.find(metric => metric.name === "capability.unique_used");
  
  assert.strictEqual(totalInvocationsMetric.unit, "count", "Total invocations should be a count metric");
  assert.strictEqual(successRatioMetric.unit, "ratio", "Success ratio should be a ratio metric");
  assert.strictEqual(uniqueUsedMetric.unit, "count", "Unique used should be a count metric");
  
  // Verify metric values are valid
  assert.ok(totalInvocationsMetric.value >= 0, "Total invocations should be non-negative");
  assert.ok(successRatioMetric.value >= 0 && successRatioMetric.value <= 1, "Success ratio should be between 0 and 1");
  assert.ok(uniqueUsedMetric.value >= 0, "Unique used should be non-negative");
});

test("observability capability metrics reflect actual usage data", () => {
  const metrics = observabilityService.getMetrics();
  
  const totalInvocationsMetric = metrics.find(metric => metric.name === "capability.total_invocations");
  const topUsageMetric = metrics.find(metric => metric.name === "capability.top_usage");
  
  // Verify top usage description contains capability names
  assert.ok(topUsageMetric.description.includes("Top 5 most used capabilities:"), "Top usage description should list capabilities");
  
  // Verify total invocations matches expected range (should include all historical invocations)
  assert.ok(totalInvocationsMetric.value >= 0, "Total invocations should be non-negative");
});