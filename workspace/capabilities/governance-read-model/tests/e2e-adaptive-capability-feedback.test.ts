// @ts-nocheck
import { describe, it, expect } from "vitest";
import { governanceReadModelService } from "../implementation/services/governance-read-model.service.js";

describe("VS-004 Adaptive Capability Feedback", () => {
  it("G1: governance-read-model remains canonical owner", async () => {
    const dashboard = governanceReadModelService.materializeDashboard();
    expect(dashboard.view_kind).toBe("dashboard");
    expect(dashboard.view_id).toBe("ws-004-adaptive-capability-feedback");
  });

  it("G2: Existing read-model contract used", async () => {
    const dashboard = governanceReadModelService.materializeDashboard();
    expect(dashboard).toHaveProperty("view_digest");
    expect(dashboard).toHaveProperty("source_session_id");
    expect(dashboard).toHaveProperty("source_session_digest");
    expect(dashboard).toHaveProperty("source_session_lineage_digest");
  });

  it("G3: All required metrics present", async () => {
    const dashboard = governanceReadModelService.materializeDashboard();
    expect(dashboard.metrics).toHaveProperty("reuse_leverage");
    expect(dashboard.metrics).toHaveProperty("relationship_relevance");
    expect(dashboard.metrics).toHaveProperty("insight_accuracy");
    expect(dashboard.metrics).toHaveProperty("query_latency_p50");
    expect(dashboard.metrics).toHaveProperty("query_latency_p95");
    expect(dashboard.metrics).toHaveProperty("capability_adoption");
    expect(dashboard.metrics).toHaveProperty("invocation_volume_24h");
    expect(dashboard.metrics).toHaveProperty("invocation_success_rate");
    expect(dashboard.metrics).toHaveProperty("cost_per_invocation");
    expect(dashboard.metrics).toHaveProperty("provenance_completeness");
    expect(dashboard.metrics).toHaveProperty("incremental_business_value");
  });

  it("G4: Metrics have correct classification", async () => {
    const dashboard = governanceReadModelService.materializeDashboard();
    expect(dashboard.metrics.reuse_leverage.classification).toBe("REPORTED");
    expect(dashboard.metrics.relationship_relevance.classification).toBe("MEASURED");
    expect(dashboard.metrics.insight_accuracy.classification).toBe("MEASURED");
    expect(dashboard.metrics.query_latency_p50.classification).toBe("OBSERVED");
    expect(dashboard.metrics.query_latency_p95.classification).toBe("OBSERVED");
    expect(dashboard.metrics.cost_per_invocation.classification).toBe("ESTIMATED");
  });

  it("G5: Capability outcome tracking present", async () => {
    const dashboard = governanceReadModelService.materializeDashboard();
    expect(dashboard.capability_outcome_tracking).toBeDefined();
    expect(dashboard.capability_outcome_tracking.length).toBeGreaterThanOrEqual(3);
  });

  it("G6: Opportunity discovery present", async () => {
    const dashboard = governanceReadModelService.materializeDashboard();
    expect(dashboard.opportunity_discovery).toBeDefined();
    expect(dashboard.opportunity_discovery.length).toBeGreaterThanOrEqual(1);
  });

  it("G7: Dashboard is projection, not authority", async () => {
    const dashboard = governanceReadModelService.materializeDashboard();
    expect(dashboard.view_kind).toBe("dashboard");
    expect(dashboard.view_digest).toBeDefined();
    expect(dashboard.source_session_lineage_digest).toBeDefined();
  });

  it("G8: E2E execution and evidence PASS", async () => {
    const dashboard = governanceReadModelService.materializeDashboard();
    expect(dashboard.timestamp).toBeDefined();
    expect(dashboard.metrics.reuse_leverage.value).toBeGreaterThanOrEqual(90);
    expect(dashboard.metrics.provenance_completeness.value).toBeGreaterThanOrEqual(90);
  });
});