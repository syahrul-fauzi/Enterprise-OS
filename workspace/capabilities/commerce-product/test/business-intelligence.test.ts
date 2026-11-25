import assert from "node:assert";
import { describe, it, before } from "node:test";
import { businessIntelligenceCommands } from "../implementation/commands/business-intelligence.commands.js";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.js";
import { newSessionId, SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.js";

describe("L5 Business Intelligence — Real System Metrics Dashboard", () => {
  let context: {
    tenant_id: string;
    workspace_id: string;
    actor_id: string;
    session_id: string;
  };

  before(async () => {
    const session = await SessionRepositoryInMemory.create({
      id: newSessionId(),
      tenantId: "test-tenant",
      workspaceId: "test-workspace",
      actorId: "test-actor",
      actorLabel: "Test User",
      userId: "user-test-001",
      productId: "commsme.default",
      isAgent: false,
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
      revokedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    context = {
      tenant_id: session.tenantId,
      workspace_id: session.workspaceId,
      actor_id: session.actorId,
      session_id: session.id
    };
  });

  it("bi.dashboard — generates real-time pipeline metrics from existing system data", async () => {
    await commercialPipelineCommands["pipeline.initiate"]({ demandId: "demand-bi-test-001", customerId: "customer-bi-001" }, context);
    const initiateResult = await commercialPipelineCommands["pipeline.initiate"]({ demandId: "demand-bi-test-002", customerId: "customer-bi-002" }, context);
    await commercialPipelineCommands["pipeline.match"]({ pipelineId: initiateResult.pipeline.id, matchedProviders: [{ id: "provider-bi-001", name: "Provider BI", capabilityMatch: 0.9 }], urgency: "high" }, context);
    await commercialPipelineCommands["pipeline.generateProposal"]({ pipelineId: initiateResult.pipeline.id, offerId: "offer-bi-001", providerId: "provider-bi-001", totalPrice: 18000000, leadTimeDays: 14, terms: "Test terms" }, context);
    const dashboardResult = await businessIntelligenceCommands["bi.dashboard"]({}, context);
    assert.ok(dashboardResult.dashboardGeneratedAt);
    assert.strictEqual(dashboardResult.pipelineMetrics.totalPipelines, 2);
    assert.strictEqual(dashboardResult.pipelineMetrics.leadCount, 1);
    assert.strictEqual(dashboardResult.pipelineMetrics.proposedCount, 1);
    assert.strictEqual(dashboardResult.pipelineMetrics.totalPipelineValue, 18000000);
    assert.strictEqual(dashboardResult.pipelineMetrics.avgDealSize, 18000000);
    assert.ok(dashboardResult.pipelineMetrics.avgMatchScore > 0);
  });

  it("bi.forecast — generates revenue forecast based on pipeline metrics", async () => {
    const initiateResult = await commercialPipelineCommands["pipeline.initiate"]({ demandId: "demand-bi-test-003", customerId: "customer-bi-003" }, context);
    await commercialPipelineCommands["pipeline.match"]({ pipelineId: initiateResult.pipeline.id, matchedProviders: [{ id: "provider-bi-002", name: "Provider BI 2", capabilityMatch: 0.85 }], urgency: "medium" }, context);
    await commercialPipelineCommands["pipeline.generateProposal"]({ pipelineId: initiateResult.pipeline.id, offerId: "offer-bi-002", providerId: "provider-bi-002", totalPrice: 25000000, leadTimeDays: 21, terms: "Test terms 2" }, context);
    const forecastResult = await businessIntelligenceCommands["bi.forecast"]({}, context);
    assert.ok(forecastResult.forecastGeneratedAt);
    assert.ok(forecastResult.next7Days.projectedDeals > 0);
    assert.ok(forecastResult.next7Days.projectedRevenue > 0);
    assert.strictEqual(forecastResult.next7Days.confidenceLevel, "medium");
    assert.ok(forecastResult.next30Days.projectedDeals > forecastResult.next7Days.projectedDeals);
    assert.ok(forecastResult.next30Days.projectedRevenue > forecastResult.next7Days.projectedRevenue);
    assert.strictEqual(forecastResult.next30Days.confidenceLevel, "low");
  });
});