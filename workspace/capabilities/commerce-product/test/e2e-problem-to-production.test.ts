import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.ts";
import { providerOnboardingCommands } from "../implementation/commands/provider-onboarding.commands.ts";
import { offerCatalogCommands } from "../implementation/commands/offer-catalog.commands.ts";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.ts";
import { businessIntelligenceCommands } from "../implementation/commands/business-intelligence.commands.ts";
import { newSessionId, SessionRepositoryInMemory, resetSessionRepository } from "../../identity/implementation/repositories/session.inmemory.ts";

describe("Problem-to-Production Vertical Slice — E2E Journey", () => {
  it("Full E2E Journey: Problem-to-Production all 7 steps", async () => {
    await resetSessionRepository();
    const sessionRepository = SessionRepositoryInMemory;
    const session = await sessionRepository.create({
      id: newSessionId(),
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

    const context = {
      tenant_id: session.tenantId,
      workspace_id: session.workspaceId,
      actor_id: session.actorId,
      session_id: session.id
    };

    console.log("\n=== STEP 1: Customer submits a problem ===");
    const step1 = await demandIntakeCommands["demand-intake.create"]({
      title: "Spare Part Recovery Request - Gearbox Housing",
      description: "Customer needs reverse engineering for gearbox housing with 3 photos and STEP file",
      category: "spare-part-recovery",
      workId: "work-test-001"
    }, context);
    assert.ok(step1, "Step 1 result should be defined");
    assert.ok(step1.demand, "Demand should exist");
    console.log("✅ Step 1 passed: Problem submitted successfully");

    console.log("\n=== STEP 2: List all demands ===");
    const step2 = await demandIntakeCommands["demand.list"]({}, context);
    assert.ok(step2, "Step 2 result should be defined");
    assert.ok(Array.isArray(step2), "Step 2 should be an array");
    assert.equal(step2.length, 1, "Should have 1 demand");
    console.log("✅ Step 2 passed: Demand list retrieved successfully");

    console.log("\n=== STEP 3: Register test provider ===");
    const step3a = await providerOnboardingCommands["provider.register"]({
      name: "PT Precision Engineering",
      email: "engineering@precision.co.id",
      phone: "+62 21 1234 5678",
      company: "PT Precision Engineering Indonesia",
      capabilities: ["spare-part-recovery", "reverse-engineering"]
    }, context);
    assert.ok(step3a, "Step 3a result should be defined");
    assert.ok(step3a.provider, "Provider should exist");
    
    const step3b = await providerOnboardingCommands["provider.verify"]({
      providerId: step3a.provider.id
    }, context);
    assert.ok(step3b, "Step 3b result should be defined");
    assert.equal(step3b.provider.verificationStatus, "verified", "Provider should be verified");
    
    const step3c = await providerOnboardingCommands["provider.match"]({
      requiredCapability: "spare-part-recovery"
    }, context);
    assert.ok(step3c, "Step 3c result should be defined");
    assert.ok(step3c.matchingProviders, "Matching providers list should exist");
    console.log("✅ Step 3 passed: Provider matching completed");

    console.log("\n=== STEP 4: Quotation preparation ===");
    const step4a = await offerCatalogCommands["offer.calculate"]({
      offerCode: "O2",
      complexity: 1.2,
      materialFactor: 1.1,
      leadTimeUrgency: 1.0
    }, context);
    assert.ok(step4a, "Step 4a result should be defined");
    assert.ok(step4a.estimatedPrice, "Estimated price should exist");
    
    const step4b = await offerCatalogCommands["offer.create"]({
      offerCode: "O2",
      demandId: step1.demand.id,
      providerId: step3a.provider.id,
      specifications: "Gearbox housing reverse engineering with CAD model"
    }, context);
    assert.ok(step4b, "Step 4b result should be defined");
    assert.ok(step4b.offer, "Offer should exist");
    console.log("✅ Step 4 passed: Quotation preparation completed");

    console.log("\n=== STEP 5: Initiate commercial pipeline ===");
    const step5 = await commercialPipelineCommands["pipeline.initiate"]({
      demandId: step1.demand.id,
      customerId: "customer-test-001"
    }, context);
    assert.ok(step5, "Step 5 result should be defined");
    assert.equal(step5.pipeline.status, "lead", "Pipeline should be in lead status");
    console.log("✅ Step 5 passed: Pipeline initiated successfully");

    console.log("\n=== STEP 6: Generate proposal ===");
    const step6 = await commercialPipelineCommands["pipeline.generateProposal"]({
      pipelineId: step5.pipeline.id,
      offerId: step4b.offer.id,
      providerId: step3a.provider.id,
      totalPrice: step4a.estimatedPrice,
      leadTimeDays: step4a.estimatedLeadTimeDays
    }, context);
    assert.ok(step6, "Step 6 result should be defined");
    assert.equal(step6.pipeline.status, "proposed", "Pipeline should be in proposed status");
    console.log("✅ Step 6 passed: Proposal generated successfully");

    console.log("\n=== STEP 7: Accept proposal and business intelligence ===");
    const step7 = await commercialPipelineCommands["pipeline.accept"]({
      pipelineId: step6.pipeline.id,
      reason: "Customer accepted proposal"
    }, context);
    assert.ok(step7, "Step 7 result should be defined");
    assert.equal(step7.pipeline.status, "accepted", "Pipeline should be in accepted status");

    const dashboard = await businessIntelligenceCommands["bi.dashboard"]({}, context);
    assert.ok(dashboard, "Dashboard result should be defined");
    assert.ok(dashboard.pipelineMetrics, "Pipeline metrics should exist");
    console.log("✅ Step 7 passed: Acceptance and business intelligence completed");

    console.log("\n========================================");
    console.log("✅ ALL 7 STEPS PASSED — E2E JOURNEY COMPLETE!");
    console.log("========================================\n");
  });
});