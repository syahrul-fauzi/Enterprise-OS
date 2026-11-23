import { describe, it, expect } from "vitest";
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.js";
import { providerOnboardingCommands } from "../implementation/commands/provider-onboarding.commands.js";
import { offerCatalogCommands } from "../implementation/commands/offer-catalog.commands.js";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.js";
import { growthDashboardCommands } from "../implementation/commands/growth-dashboard.commands.js";

const mockContext = { tenantId: "test-tenant", userId: "test-user" };

describe("E2E Vertical Slice: Problem-to-Production (Spare Part Recovery)", () => {
  it("Langkah 1: Customer submits a problem", async () => {
    const demand = await demandIntakeCommands["demand.create"]({
      title: "Spare part recovery request",
      description: "Customer membutuhkan spare part reverse engineering untuk mesin produksi",
      category: "spare-part-recovery",
      priority: "high"
    }, mockContext);
    
    expect(demand).toBeDefined();
    expect(demand.id).toBeDefined();
    expect(demand.title).toBe("Spare part recovery request");
    console.log("✅ Langkah 1 selesai: Demand dibuat dengan ID", demand.id);
    return demand;
  });

  it("Langkah 2: Requirement assessment", async () => {
    const demand = await demandIntakeCommands["demand.create"]({
      title: "Spare part recovery request",
      description: "Customer membutuhkan spare part reverse engineering untuk mesin produksi",
      category: "spare-part-recovery",
      priority: "high"
    }, mockContext);
    
    const classified = await demandIntakeCommands["demand.classify"]({
      demandId: demand.id,
      classification: "technical-assessment-required",
      confidence: 0.92
    }, mockContext);
    
    expect(classified).toBeDefined();
    expect(classified.classification).toBe("technical-assessment-required");
    console.log("✅ Langkah 2 selesai: Requirement assessment selesai");
    return demand;
  });

  it("Langkah 3: Provider matching", async () => {
    const provider = await providerOnboardingCommands["provider.create"]({
      name: "Precision Engineering Co",
      capabilities: ["reverse-engineering", "cnc-machining", "quality-assurance"],
      verificationStatus: "verified"
    }, mockContext);
    
    expect(provider).toBeDefined();
    expect(provider.id).toBeDefined();
    
    const match = await providerOnboardingCommands["provider.match"]({
      demandCategory: "spare-part-recovery"
    }, mockContext);
    
    expect(match).toBeDefined();
    expect(Array.isArray(match)).toBe(true);
    console.log("✅ Langkah 3 selesai: Provider matching menemukan", match.length, "provider");
    return { provider, match };
  });

  it("Langkah 4: Quotation preparation", async () => {
    const demand = await demandIntakeCommands["demand.create"]({
      title: "Spare part recovery request",
      description: "Customer membutuhkan spare part reverse engineering untuk mesin produksi",
      category: "spare-part-recovery",
      priority: "high"
    }, mockContext);
    
    const provider = await providerOnboardingCommands["provider.create"]({
      name: "Precision Engineering Co",
      capabilities: ["reverse-engineering", "cnc-machining", "quality-assurance"],
      verificationStatus: "verified"
    }, mockContext);
    
    const offer = await offerCatalogCommands["offer.generate"]({
      demandId: demand.id,
      providerId: provider.id,
      offerType: "O2",
      specifications: {
        material: "aluminum-6061",
        tolerance: "±0.05mm",
        leadTimeDays: 7
      }
    }, mockContext);
    
    expect(offer).toBeDefined();
    expect(offer.id).toBeDefined();
    expect(offer.price).toBeGreaterThan(0);
    console.log("✅ Langkah 4 selesai: Quotation prepared, harga", offer.price);
    return { demand, provider, offer };
  });

  it("Langkah 5: Customer proposal", async () => {
    const demand = await demandIntakeCommands["demand.create"]({
      title: "Spare part recovery request",
      description: "Customer membutuhkan spare part reverse engineering untuk mesin produksi",
      category: "spare-part-recovery",
      priority: "high"
    }, mockContext);
    
    const provider = await providerOnboardingCommands["provider.create"]({
      name: "Precision Engineering Co",
      capabilities: ["reverse-engineering", "cnc-machining", "quality-assurance"],
      verificationStatus: "verified"
    }, mockContext);
    
    const offer = await offerCatalogCommands["offer.generate"]({
      demandId: demand.id,
      providerId: provider.id,
      offerType: "O2",
      specifications: {
        material: "aluminum-6061",
        tolerance: "±0.05mm",
        leadTimeDays: 7
      }
    }, mockContext);
    
    const pipeline = await commercialPipelineCommands["pipeline.create"]({
      demandId: demand.id,
      providerId: provider.id,
      offerId: offer.id
    }, mockContext);
    
    expect(pipeline).toBeDefined();
    expect(pipeline.id).toBeDefined();
    
    const proposed = await commercialPipelineCommands["pipeline.propose"]({
      pipelineId: pipeline.id
    }, mockContext);
    
    expect(proposed).toBeDefined();
    expect(proposed.status).toBe("proposed");
    console.log("✅ Langkah 5 selesai: Customer proposal dikirim");
    return { demand, provider, offer, pipeline };
  });

  it("Langkah 6: Controlled execution", async () => {
    const demand = await demandIntakeCommands["demand.create"]({
      title: "Spare part recovery request",
      description: "Customer membutuhkan spare part reverse engineering untuk mesin produksi",
      category: "spare-part-recovery",
      priority: "high"
    }, mockContext);
    
    const provider = await providerOnboardingCommands["provider.create"]({
      name: "Precision Engineering Co",
      capabilities: ["reverse-engineering", "cnc-machining", "quality-assurance"],
      verificationStatus: "verified"
    }, mockContext);
    
    const offer = await offerCatalogCommands["offer.generate"]({
      demandId: demand.id,
      providerId: provider.id,
      offerType: "O2",
      specifications: {
        material: "aluminum-6061",
        tolerance: "±0.05mm",
        leadTimeDays: 7
      }
    }, mockContext);
    
    const pipeline = await commercialPipelineCommands["pipeline.create"]({
      demandId: demand.id,
      providerId: provider.id,
      offerId: offer.id
    }, mockContext);
    
    await commercialPipelineCommands["pipeline.propose"]({ pipelineId: pipeline.id }, mockContext);
    await commercialPipelineCommands["pipeline.approve"]({ pipelineId: pipeline.id }, mockContext);
    
    const executed = await commercialPipelineCommands["pipeline.execute"]({ pipelineId: pipeline.id }, mockContext);
    expect(executed).toBeDefined();
    expect(executed.status).toBe("executing");
    
    const completed = await commercialPipelineCommands["pipeline.complete"]({ pipelineId: pipeline.id }, mockContext);
    expect(completed).toBeDefined();
    expect(completed.status).toBe("completed");
    console.log("✅ Langkah 6 selesai: Controlled execution selesai");
    return { demand, provider, offer, pipeline };
  });

  it("Langkah 7: Acceptance and business intelligence", async () => {
    const demand = await demandIntakeCommands["demand.create"]({
      title: "Spare part recovery request",
      description: "Customer membutuhkan spare part reverse engineering untuk mesin produksi",
      category: "spare-part-recovery",
      priority: "high"
    }, mockContext);
    
    const provider = await providerOnboardingCommands["provider.create"]({
      name: "Precision Engineering Co",
      capabilities: ["reverse-engineering", "cnc-machining", "quality-assurance"],
      verificationStatus: "verified"
    }, mockContext);
    
    const offer = await offerCatalogCommands["offer.generate"]({
      demandId: demand.id,
      providerId: provider.id,
      offerType: "O2",
      specifications: {
        material: "aluminum-6061",
        tolerance: "±0.05mm",
        leadTimeDays: 7
      }
    }, mockContext);
    
    const pipeline = await commercialPipelineCommands["pipeline.create"]({
      demandId: demand.id,
      providerId: provider.id,
      offerId: offer.id
    }, mockContext);
    
    await commercialPipelineCommands["pipeline.propose"]({ pipelineId: pipeline.id }, mockContext);
    await commercialPipelineCommands["pipeline.approve"]({ pipelineId: pipeline.id }, mockContext);
    await commercialPipelineCommands["pipeline.execute"]({ pipelineId: pipeline.id }, mockContext);
    await commercialPipelineCommands["pipeline.complete"]({ pipelineId: pipeline.id }, mockContext);
    
    const dashboard = await growthDashboardCommands["growth.dashboard"]({}, mockContext);
    
    expect(dashboard).toBeDefined();
    expect(dashboard.demandCount).toBeGreaterThan(0);
    expect(dashboard.providerCount).toBeGreaterThan(0);
    expect(dashboard.offerCount).toBeGreaterThan(0);
    expect(dashboard.pipelineCount).toBeGreaterThan(0);
    
    console.log("✅ Langkah 7 selesai: Business intelligence menampilkan hasil");
    console.log("📊 Dashboard summary:", {
      demandCount: dashboard.demandCount,
      providerCount: dashboard.providerCount,
      offerCount: dashboard.offerCount,
      pipelineCount: dashboard.pipelineCount
    });
  });
});