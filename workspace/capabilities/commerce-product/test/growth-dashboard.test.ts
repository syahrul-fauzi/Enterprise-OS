import assert from "node:assert";
import { describe, it } from "node:test";
import { growthDashboardCommands } from "../implementation/commands/growth-dashboard.commands.js";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.js";
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.js";
import { providerOnboardingCommands } from "../implementation/commands/provider-onboarding.commands.js";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.js";
import { SessionId } from "@repo/contracts-core";

describe("L5 Growth Dashboard — Full System Summary", () => {
  let context;

  it("setup — create test session", async () => {
    const sessionRepository = SessionRepositoryInMemory;
    const session = await sessionRepository.create({
      id: SessionId("session-growth-test-001"),
      tenantId: "tenant-test-001",
      workspaceId: "workspace-test-001",
      actorId: "actor-test-001",
      actorLabel: "Test Customer",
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

  it("growth.dashboard — generates full system summary from L1-L4 data", async () => {
    await demandIntakeCommands["demand-intake.create"]({
      title: "Test demand for growth dashboard",
      description: "Problem description: reverse engineering test part",
      category: "reverse-engineering",
      sessionId: "session-growth-test-001"
    }, context);
    
    await providerOnboardingCommands["provider.register"]({
      name: "Provider Growth Test",
      capabilities: ["reverse-engineering", "3d-printing"],
      verificationStatus: "verified"
    }, context);
    
    const pipelineResult = await commercialPipelineCommands["pipeline.initiate"]({
      demandId: "demand-growth-001",
      customerId: "customer-growth-001"
    }, context);
    
    await commercialPipelineCommands["pipeline.match"]({
      pipelineId: pipelineResult.pipeline.id,
      matchedProviders: [{ id: "provider-growth-001", name: "Provider Growth Test", capabilityMatch: 0.9 }],
      urgency: "high"
    }, context);
    
    const dashboardResult = await growthDashboardCommands["growth.dashboard"]({}, context);
    
    assert.ok(dashboardResult.dashboard);
    assert.ok(dashboardResult.dashboard.summary);
    assert.ok(dashboardResult.dashboard.summary.totalDemand >= 1);
    assert.ok(dashboardResult.dashboard.summary.totalProviders >= 1);
    assert.ok(dashboardResult.dashboard.summary.totalPipelines >= 1);
    assert.ok(dashboardResult.dashboard.pipelineStatusBreakdown);
    assert.ok(dashboardResult.dashboard.unitEconomics);
    assert.ok(dashboardResult.faceProjection);
    assert.strictEqual(dashboardResult.faceProjection.view, "growth-dashboard");
  });
});