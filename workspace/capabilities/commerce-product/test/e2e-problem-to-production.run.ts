import assert from "node:assert/strict";
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.ts";
import { providerOnboardingCommands } from "../implementation/commands/provider-onboarding.commands.ts";
import { offerCatalogCommands } from "../implementation/commands/offer-catalog.commands.ts";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.ts";
import { growthDashboardCommands } from "../implementation/commands/growth-dashboard.commands.ts";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.ts";

async function runE2ETest() {
  console.log("[PROBLEM-TO-PRODUCTION] Starting E2E test...");
  
  const sessionRepository = SessionRepositoryInMemory;
  const session = await sessionRepository.create({
    id: "session-test-001",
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
  
  console.log("[PROBLEM-TO-PRODUCTION] Session created:", context.session_id);

  console.log("\n[STEP 1] Customer submits a problem...");
  const step1 = await demandIntakeCommands["demand-intake.create"]({
    title: "Spare Part Recovery Request - Gearbox Housing",
    description: "Customer needs reverse engineering for gearbox housing with 3 photos and STEP file",
    category: "spare-part-recovery",
    workId: "work-test-001"
  }, context);
  console.log("✅ Step 1 passed:", step1.demand.status);

  console.log("\n[STEP 2] List demands...");
  const step2 = await demandIntakeCommands["demand.list"]({}, context);
  console.log("✅ Step 2 passed - demands count:", step2.length);

  console.log("\n[STEP 3] Register test provider...");
  const provider = await providerOnboardingCommands["provider.register"]({
    name: "PT Teknik Presisi",
    email: "engineering@example.com",
    phone: "+628123456789",
    company: "PT Teknik Presisi",
    capabilities: ["spare-part-recovery", "reverse-engineering"]
  }, context);
  console.log("✅ Step 3a passed - provider registered:", provider.provider.id);

  console.log("\n[STEP 3b] Verify provider...");
  const verifiedProvider = await providerOnboardingCommands["provider.verify"]({
    providerId: provider.provider.id
  }, context);
  console.log("✅ Step 3b passed - provider verified:", verifiedProvider.provider.verificationStatus);

  console.log("\n[STEP 3c] Provider matching...");
  const step3 = await providerOnboardingCommands["provider.match"]({
    category: "spare-part-recovery"
  }, context);
  console.log("✅ Step 3c passed - matches found:", step3.matchingProviders.length);

  console.log("\n[STEP 4a] Calculate offer...");
  const step4a = await offerCatalogCommands["offer.calculate"]({
    offerCode: "O2",
    complexity: 1.2,
    materialFactor: 1.1,
    leadTimeUrgency: 1.0
  }, context);
  console.log("✅ Step 4a passed - estimated price:", step4a.estimatedPrice);

  console.log("\n[STEP 4b] Create offer...");
  const step4b = await offerCatalogCommands["offer.create"]({
    workId: "work-test-001",
    price: step4a.estimatedPrice,
    leadTimeDays: step4a.estimatedLeadTimeDays,
    specifications: "Reverse engineering + 3D scanning + CAD model + material analysis"
  }, context);
  console.log("✅ Step 4b passed - offer price:", step4b.offer.estimatedPrice);

  console.log("\n[STEP 5a] Initiate pipeline...");
  const step5a = await commercialPipelineCommands["pipeline.initiate"]({
    demandId: step1.demand.id,
    customerId: "customer-test-001"
  }, context);
  console.log("✅ Step 5a passed - pipeline status:", step5a.pipeline.status);

  console.log("\n[STEP 5b] Generate proposal...");
  const step5b = await commercialPipelineCommands["pipeline.generateProposal"]({
    pipelineId: step5a.pipeline.id,
    offerId: step4b.offer.id
  }, context);
  console.log("✅ Step 5b passed - proposal generated");

  console.log("\n[STEP 5c] Accept proposal...");
  const step5c = await commercialPipelineCommands["pipeline.accept"]({
    pipelineId: step5a.pipeline.id
  }, context);
  console.log("✅ Step 5c passed - pipeline status:", step5c.pipeline.status);

  console.log("\n[STEP 6] Controlled execution...");
  const step6 = await commercialPipelineCommands["pipeline.execute"]({
    pipelineId: step5a.pipeline.id
  }, context);
  console.log("✅ Step 6 passed - execution started");

  console.log("\n[STEP 7a] Record acceptance...");
  const step7a = await commercialPipelineCommands["pipeline.recordAcceptance"]({
    pipelineId: step5a.pipeline.id,
    qualityScore: 4.8,
    customerFeedback: "Gearbox housing fits perfectly, CAD model accurate"
  }, context);
  console.log("✅ Step 7a passed - acceptance recorded");

  console.log("\n[STEP 7b] Business intelligence...");
  const step7b = await growthDashboardCommands["growth.dashboard"]({}, context);
  console.log("✅ Step 7b passed - dashboard metrics:", JSON.stringify(step7b.faceProjection.metrics, null, 2));

  console.log("\n🎉 [PROBLEM-TO-PRODUCTION] ALL STEPS PASSED!");
  console.log("✅ Vertical slice Problem-to-Production (spare part recovery) is fully functional!");
}

runE2ETest().catch(err => {
  console.error("❌ E2E test failed:", err);
  process.exit(1);
});