import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.js";
import { providerOnboardingCommands } from "../implementation/commands/provider-onboarding.commands.js";
import { offerCatalogCommands } from "../implementation/commands/offer-catalog.commands.js";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.js";
import { growthDashboardCommands } from "../implementation/commands/growth-dashboard.commands.js";

const mockContext = { tenant_id: "test-tenant", workspace_id: "test-workspace", actor_id: "test-user" };

async function runE2E() {
  console.log("=== E2E VERTICAL SLICE: PROBLEM-TO-PRODUCTION ===");
  console.log("Target: Spare Part Recovery / Reverse Engineering\n");

  console.log("1️⃣  Langkah 1: Customer submits a problem");
  const demandResult = await demandIntakeCommands["demand-intake.create"]({
    title: "Spare part recovery request",
    description: "Customer membutuhkan spare part reverse engineering untuk mesin produksi",
    category: "spare-part-recovery"
  }, mockContext);
  const demand = demandResult.listing;
  console.log("   ✅ Demand dibuat dengan ID:", demand.id);

  console.log("\n2️⃣  Langkah 2: Requirement assessment");
  const demandList = await demandIntakeCommands["demand.list"]({}, mockContext);
  console.log("   ✅ Total demand:", demandList.count);

  console.log("\n3️⃣  Langkah 3: Provider matching");
  const providerResult = await providerOnboardingCommands["provider.register"]({
    name: "Precision Engineering Co",
    capabilities: ["reverse-engineering", "cnc-machining", "quality-assurance"],
    company: "Precision Engineering Co"
  }, mockContext);
  const provider = providerResult.provider;
  console.log("   ✅ Provider dibuat dengan ID:", provider.id);

  await providerOnboardingCommands["provider.verify"]({ providerId: provider.id }, mockContext);
  console.log("   ✅ Provider terverifikasi");

  const matchResult = await providerOnboardingCommands["provider.match"]({
    requiredCapability: "reverse-engineering"
  }, mockContext);
  console.log("   ✅ Provider matching menemukan", matchResult.matchCount, "provider");

  console.log("\n4️⃣  Langkah 4: Quotation preparation");
  const offerResult = await offerCatalogCommands["offer.create"]({
    demandId: demand.id,
    providerId: provider.id,
    offerCode: "O2",
    complexity: 1.2,
    materialFactor: 1.1,
    leadTimeUrgency: 1.0
  }, mockContext);
  const offer = offerResult.offer;
  console.log("   ✅ Offer dibuat dengan ID:", offer.id);
  console.log("   ✅ Harga:", offer.estimatedPrice);
  console.log("   ✅ Lead time:", offer.estimatedLeadTimeDays, "hari");

  console.log("\n5️⃣  Langkah 5: Customer proposal");
  const pipelineResult = await commercialPipelineCommands["pipeline.initiate"]({
    demandId: demand.id,
    customerId: "test-customer"
  }, mockContext);
  const pipeline = pipelineResult.pipeline;
  console.log("   ✅ Pipeline dibuat dengan ID:", pipeline.id);

  await commercialPipelineCommands["pipeline.match"]({
    pipelineId: pipeline.id,
    matchedProviders: [provider.id],
    urgency: "high"
  }, mockContext);
  console.log("   ✅ Pipeline matched dengan provider");

  await commercialPipelineCommands["pipeline.generateProposal"]({
    pipelineId: pipeline.id,
    offerId: offer.id,
    providerId: provider.id,
    totalPrice: offer.estimatedPrice,
    leadTimeDays: offer.estimatedLeadTimeDays
  }, mockContext);
  console.log("   ✅ Proposal dihasilkan");

  console.log("\n6️⃣  Langkah 6: Pipeline status verification");
  const pipelineList = await commercialPipelineCommands["pipeline.list"]({}, mockContext);
  console.log("   ✅ Total pipeline:", pipelineList.count);

  console.log("\n7️⃣  Langkah 7: Acceptance and business intelligence");
  const dashboardResult = await growthDashboardCommands["growth.dashboard"]({}, mockContext);
  const dashboard = dashboardResult.dashboard;
  console.log("   ✅ Dashboard menampilkan hasil:");
  console.log("      - Total Demand:", dashboard.summary.totalDemand);
  console.log("      - Total Providers:", dashboard.summary.totalProviders);
  console.log("      - Verified Providers:", dashboard.summary.verifiedProviders);
  console.log("      - Total Offers:", dashboard.summary.totalOffers);
  console.log("      - Total Pipelines:", dashboard.summary.totalPipelines);
  console.log("      - Total Estimated Value:", dashboard.summary.totalEstimatedValue);
  console.log("      - Conversion Rate:", dashboard.unitEconomics.conversionRate.toFixed(2));

  console.log("\n🎉 === E2E VERTICAL SLICE BERHASIL ===");
  console.log("Seluruh 7 langkah Problem-to-Production berjalan dengan sukses!");
}

runE2E().catch(err => {
  console.error("❌ Error:", err);
  process.exit(1);
});