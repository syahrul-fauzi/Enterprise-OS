import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.js";
import { providerOnboardingCommands } from "../implementation/commands/provider-onboarding.commands.js";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.js";
import { growthDashboardCommands } from "../implementation/commands/growth-dashboard.commands.js";

async function debug() {
  const context = { tenantId: "test-tenant", userId: "test-user" };
  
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
  
  const result = await growthDashboardCommands["growth.dashboard"]({}, context);
  console.log("Result:", JSON.stringify(result, null, 2));
}

debug();