// @ts-nocheck
/**
 * COMMSME Problem-to-Production Journey Regression Test
 * Full end-to-end regression: Demand → Provider → Offer → Commercial Pipeline
 */
import assert from "node:assert/strict";
import { demandIntakeCommands, ProductListingRepository } from "../implementation/commands/demand-intake.commands.ts";
import { providerOnboardingCommands, ProviderRepository } from "../implementation/commands/provider-onboarding.commands.ts";
import { offerCatalogCommands, OfferRepository } from "../implementation/commands/offer-catalog.commands.ts";
import { commercialPipelineCommands, PipelineRepository } from "../implementation/commands/commercial-pipeline.commands.ts";
import { growthDashboardCommands } from "../implementation/commands/growth-dashboard.commands.ts";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.ts";

async function runRegressionTest() {
  console.log("[COMMSME REGRESSION] Starting Problem-to-Production journey regression...");
  
  const context = {
    tenant_id: "tenant-regression-001",
    workspace_id: "workspace-regression-001",
    actor_id: "actor-regression-001"
  };
  
  const session = await SessionRepositoryInMemory.create({
    id: `session-regression-${Date.now()}`,
    tenantId: context.tenant_id,
    workspaceId: context.workspace_id,
    actorId: context.actor_id,
    actorLabel: "Regression Test Actor",
    userId: "user-regression-001",
    productId: "commsme.default",
    isAgent: false,
    issuedAt: new Date(),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    revokedAt: null,
    createdAt: new Date(),
    updatedAt: new Date()
  });
  
  context.session_id = session.id;
  
  console.log("[COMMSME REGRESSION] Using context:", context);

  console.log("\n[REGRESSION STEP 1] Customer submits problem — demand intake...");
  const demandInput = {
    title: "Spare Part Recovery Request - Gearbox Housing",
    description: "Customer needs reverse engineering for gearbox housing with 3 photos and STEP file",
    price: 1500000,
    sku: "SPARE-RECOVERY-001",
    category: "spare-part-recovery",
    stockQuantity: 1,
    workId: `work-demand-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  };
  const demandResult = await demandIntakeCommands["demand-intake.create"](demandInput, context);
  assert.ok(demandResult.demand?.id, "Demand ID harus ada");
  assert.ok(["draft", "submitted"].includes(demandResult.demand.status), "Status harus draft atau submitted");
  console.log("[REGRESSION STEP 1] ✅ Demand intake created:", demandResult.demand.id, "status:", demandResult.demand.status);

  console.log("\n[REGRESSION STEP 2] Provider registration — onboarding flow...");
  const providerInput = {
    name: "PT. Precision Engineering",
    capabilities: ["reverse_engineering", "3d_scanning", "cnc_machining"],
    verification_status: "pending"
  };
  const providerResult = await providerOnboardingCommands["provider.register"](providerInput, context);
  assert.ok(providerResult.provider?.id, "Provider ID harus ada");
  console.log("[REGRESSION STEP 2] ✅ Provider registered:", providerResult.provider.id);

  console.log("\n[REGRESSION STEP 3] Provider verification — verification status...");
  const verifyInput = { providerId: providerResult.provider.id };
  const verifyResult = await providerOnboardingCommands["provider.verify"](verifyInput, context);
  assert.ok(verifyResult.provider?.verificationStatus === "verified", "Provider harus terverifikasi");
  console.log("[REGRESSION STEP 3] ✅ Provider verified");

  console.log("\n[REGRESSION STEP 4] Offer calculation — pricing estimator...");
  const offerInput = {
    offerCode: "O1",
    complexity: 1.0,
    materialFactor: 1.0,
    leadTimeUrgency: 1.0
  };
  const offerResult = await offerCatalogCommands["offer.calculate"](offerInput, context);
  assert.ok(offerResult.estimatedPrice, "Estimasi biaya harus ada");
  assert.ok(offerResult.estimatedLeadTimeDays, "Estimasi lead time harus ada");
  console.log("[REGRESSION STEP 4] ✅ Offer calculated:", offerResult.estimatedPrice, "/", offerResult.estimatedLeadTimeDays, "hari");

  console.log("\n[REGRESSION STEP 5] Create offer — service catalog...");
  const createOfferInput = {
    offerCode: "O1",
    complexity: 1.0,
    materialFactor: 1.0,
    leadTimeUrgency: 1.0,
    demandId: demandResult.demand.id,
    providerId: providerResult.provider.id
  };
  const createOfferResult = await offerCatalogCommands["offer.create"](createOfferInput, context);
  assert.ok(createOfferResult.offer?.id, "Offer ID harus ada");
  console.log("[REGRESSION STEP 5] ✅ Offer created:", createOfferResult.offer.id);

  console.log("\n[REGRESSION STEP 6] Pipeline initiation — lead status...");
  const pipelineInput = {
    demandId: demandResult.demand.id,
    providerId: providerResult.provider.id,
    offerId: createOfferResult.offer.id
  };
  const pipelineResult = await commercialPipelineCommands["pipeline.initiate"](pipelineInput, context);
  assert.ok(pipelineResult.pipeline?.id, "Pipeline ID harus ada");
  assert.strictEqual(pipelineResult.pipeline.status, "lead", "Status harus lead");
  console.log("[REGRESSION STEP 6] ✅ Pipeline initiated:", pipelineResult.pipeline.id);

  console.log("\n[REGRESSION STEP 7] Pipeline matching — provider scoring...");
  const matchInput = {
    pipelineId: pipelineResult.pipeline.id,
    matchedProviders: [providerResult.provider.id],
    urgency: "medium"
  };
  const matchResult = await commercialPipelineCommands["pipeline.match"](matchInput, context);
  assert.ok(matchResult.pipeline?.matchScore, "Skor provider harus ada");
  console.log("[REGRESSION STEP 7] ✅ Pipeline matched, score:", matchResult.pipeline.matchScore);

  console.log("\n[REGRESSION STEP 8] Proposal generation — document generation...");
  const proposalInput = {
    pipelineId: pipelineResult.pipeline.id,
    offerId: createOfferResult.offer.id,
    providerId: providerResult.provider.id,
    totalPrice: offerResult.estimatedPrice,
    leadTimeDays: offerResult.estimatedLeadTimeDays,
    terms: "Standard terms apply"
  };
  const proposalResult = await commercialPipelineCommands["pipeline.generateProposal"](proposalInput, context);
  assert.ok(proposalResult.proposal?.id, "Proposal ID harus ada");
  console.log("[REGRESSION STEP 8] ✅ Proposal generated:", proposalResult.proposal.id);

  console.log("\n[REGRESSION STEP 9] List all pipelines — persistence verification...");
  const listPipelinesResult = await commercialPipelineCommands["pipeline.list"]({}, context);
  assert.ok(Array.isArray(listPipelinesResult.pipelines), "Pipeline list harus berupa array");
  assert.ok(listPipelinesResult.pipelines.length >= 1, "Setidaknya ada 1 pipeline");
  console.log("[REGRESSION STEP 9] ✅ Listed", listPipelinesResult.pipelines.length, "pipelines");

  console.log("\n[REGRESSION STEP 10] List all offers — catalog verification...");
  const listOffersResult = await offerCatalogCommands["offer.list"]({}, context);
  assert.ok(Array.isArray(listOffersResult.offers), "Offer list harus berupa array");
  assert.ok(listOffersResult.offers.length >= 1, "Setidaknya ada 1 offer");
  console.log("[REGRESSION STEP 10] ✅ Listed", listOffersResult.offers.length, "offers");

  console.log("\n[REGRESSION STEP 11] List all providers — persistence verification...");
  const listProvidersResult = await providerOnboardingCommands["provider.list"]({}, context);
  assert.ok(Array.isArray(listProvidersResult.providers), "Provider list harus berupa array");
  assert.ok(listProvidersResult.providers.length >= 1, "Setidaknya ada 1 provider");
  console.log("[REGRESSION STEP 11] ✅ Listed", listProvidersResult.providers.length, "providers");

  console.log("\n[REGRESSION STEP 12] List all demands — persistence verification...");
  const listDemandsResult = await demandIntakeCommands["demand.list"]({}, context);
  assert.ok(Array.isArray(listDemandsResult), "Demand list harus berupa array");
  const demands = listDemandsResult;
  assert.ok(demands.length >= 1, "Setidaknya ada 1 demand");
  console.log("[REGRESSION STEP 12] ✅ Listed", demands.length, "demands");

  console.log("\n[REGRESSION STEP 13] Growth Dashboard — business metrics...");
  const growthDashboardResult = await growthDashboardCommands["growth.dashboard"]({}, context);
  assert.ok(growthDashboardResult.dashboard?.summary, "Dashboard summary harus ada");
  assert.ok(growthDashboardResult.dashboard.summary.totalDemand >= 1, "Total demand harus >= 1");
  assert.ok(growthDashboardResult.dashboard.summary.totalEstimatedValue >= 5000000, "Total estimasi nilai harus >= 5jt");
  console.log("[REGRESSION STEP 13] ✅ Growth Dashboard — total demand:", growthDashboardResult.dashboard.summary.totalDemand, "total value:", growthDashboardResult.dashboard.summary.totalEstimatedValue);

  console.log("\n[COMMSME REGRESSION] ✅ All 13 regression steps passed!");
  console.log("[COMMSME REGRESSION] ✅ Problem-to-Production journey end-to-end verified");
  console.log("[COMMSME REGRESSION] ✅ Regression test completed successfully!");
}

runRegressionTest().catch(err => {
  console.error("[COMMSME REGRESSION] ❌ Test failed:", err);
  process.exit(1);
});