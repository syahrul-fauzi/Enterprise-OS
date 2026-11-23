import assert from "node:assert";
import { describe, it } from "node:test";
import { growthDashboardCommands } from "../implementation/commands/growth-dashboard.commands.js";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.js";
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.js";
import { providerOnboardingCommands } from "../implementation/commands/provider-onboarding.commands.js";

describe("L5 Growth Dashboard — Full System Summary", () => {
  const context = { tenantId: "test-tenant", userId: "test-user" };

  it("growth.dashboard — generates full system summary from L1-L4 data", async () => {
    await demandIntakeCommands["demand-intake.create"]({
      customerId: "customer-growth-001",
      problemDescription: "Test demand for growth dashboard",
      category: "reverse-engineering"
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