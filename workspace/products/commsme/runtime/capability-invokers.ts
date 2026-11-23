import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";

async function invokeCapability<Output = unknown>(
  capability: string,
  commandName: string,
  input: unknown,
): Promise<Output> {
  const command = capabilityRegistry.get(capability, commandName);
  if (!command) {
    throw new Error(`Capability ${capability} command ${commandName} not found`);
  }
  return command.execute(input) as Promise<Output>;
}

export async function invokeBusinessFormation(input: unknown) {
  return invokeCapability("work-formation", "work.create", input);
}

export async function invokeLegalCase(input: unknown) {
  return invokeCapability("legal-case", "case.create", input);
}

export async function invokeServiceDiscovery(input: unknown) {
  return invokeCapability("service-discovery", "service.find", input);
}

export async function invokeSmaceContent(input: unknown) {
  return invokeCapability("smace", "content.generate", input);
}

export async function invokeReDesignPhotography(input: unknown) {
  return invokeCapability("redesign", "photography.generate", input);
}

export async function invokeDealCoordinatorQuote(input: unknown) {
  return invokeCapability("deal-coordinator", "quote.create", input);
}

export async function invokeEcommerceOps(input: unknown) {
  return invokeCapability("ecommerce-ops", "order.create", input);
}

export async function invokeBpdAnalysis(input: unknown) {
  return invokeCapability("bpd", "analysis.generate", input);
}

export default invokeCapability;