// @ts-nocheck
import { randomUUID } from "node:crypto";
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.js";
import { providerOnboardingCommands } from "../implementation/commands/provider-onboarding.commands.js";
import { offerCatalogCommands } from "../implementation/commands/offer-catalog.commands.js";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.js";

const SIMULATED_TENANT_ID = "tenant-test-001";
const SIMULATED_ACTOR_ID = "actor-test-001";
const SIMULATED_SESSION_ID = "session-test-001";
const SIMULATED_WORKSPACE_ID = "workspace-test-001";

const context = {
  tenant_id: SIMULATED_TENANT_ID,
  actor_id: SIMULATED_ACTOR_ID,
  session_id: SIMULATED_SESSION_ID,
  workspace_id: SIMULATED_WORKSPACE_ID
};

async function seedSimulatedData() {
  console.log("[Seed] Starting simulated data seeding...");

  const demand1 = await demandIntakeCommands["demand-intake.create"]({
    title: "Kebutuhan spare part gearbox conveyor",
    description: "Perlu gearbox conveyor untuk mesin produksi, material besi cor, ukuran sesuai gambar terlampir",
    category: "reverse-engineering"
  }, context);
  console.log("[Seed] Created demand:", demand1.demand.id);

  const provider1 = await providerOnboardingCommands["provider.register"]({
    name: "Budi Santoso",
    email: "budi.machining@simulated.id",
    phone: "+6281200000001",
    company: "Santoso Machining Workshop",
    capabilities: ["cnc-machining", "reverse-engineering", "casting"]
  }, context);
  await providerOnboardingCommands["provider.verify"]({ providerId: provider1.provider.id }, context);
  console.log("[Seed] Created verified provider 1:", provider1.provider.id);

  const provider2 = await providerOnboardingCommands["provider.register"]({
    name: "Dewi Lestari",
    email: "dewi.precision@simulated.id",
    phone: "+6281200000002",
    company: "Lestari Precision Parts",
    capabilities: ["cnc-machining", "reverse-engineering", "3d-printing"]
  }, context);
  await providerOnboardingCommands["provider.verify"]({ providerId: provider2.provider.id }, context);
  console.log("[Seed] Created verified provider 2:", provider2.provider.id);

  const offerCalculation = await offerCatalogCommands["offer.calculate"]({
    offerCode: "O2",
    complexity: 1.2,
    materialFactor: 1.1,
    leadTimeUrgency: 1.0
  }, context);
  console.log("[Seed] Calculated offer O2:", offerCalculation.estimatedPrice);

  const pipeline1 = await commercialPipelineCommands["pipeline.initiate"]({
    demandId: demand1.demand.id,
    customerId: "SIMULATED_CUSTOMER_001"
  }, context);
  console.log("[Seed] Initiated pipeline:", pipeline1.pipeline.id);

  const matchResult = await providerOnboardingCommands["provider.match"]({
    requiredCapability: "reverse-engineering"
  }, context);
  console.log("[Seed] Found matching providers:", matchResult.matchCount);

  await commercialPipelineCommands["pipeline.match"]({
    pipelineId: pipeline1.pipeline.id,
    matchedProviders: matchResult.matchingProviders.map(p => p.id),
    urgency: "high"
  }, context);
  console.log("[Seed] Pipeline matched with providers");

  await commercialPipelineCommands["pipeline.generateProposal"]({
    pipelineId: pipeline1.pipeline.id,
    offerId: "O2",
    providerId: provider1.provider.id,
    totalPrice: offerCalculation.estimatedPrice,
    leadTimeDays: offerCalculation.estimatedLeadTimeDays,
    terms: "Pembayaran DP 50% sebelum produksi, pelunasan sebelum pengiriman"
  }, context);
  console.log("[Seed] Generated proposal for pipeline");

  const biDashboard = await import("../implementation/commands/business-intelligence.commands.js").then(m => m.businessIntelligenceCommands["bi.dashboard"]({}, context));
  console.log("[Seed] Business Intelligence metrics:", JSON.stringify(biDashboard, null, 2));

  console.log("[Seed] Seeding completed successfully!");
}

seedSimulatedData().catch(err => {
  console.error("[Seed] Error:", err);
  process.exit(1);
});