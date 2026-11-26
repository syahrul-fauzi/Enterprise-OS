import { capabilityRegistry } from "../../../../packages/core/kernel/src/registry/capability-command-registry.js";
import { serviceDiscoveryService } from "../services/service-discovery.service.ts";
import { ServiceFindInputSchema, ServiceFindOutputSchema } from "../contracts/service-discovery.contracts.ts";

export async function registerServiceDiscoveryCommands() {
  await capabilityRegistry.register({
    capability: "service-discovery",
    name: "service.find",
    execute: async (input: any) => {
      return serviceDiscoveryService.findServices(input);
    },
    schema: {
      input: ServiceFindInputSchema,
      output: ServiceFindOutputSchema
    }
  });
  
  console.log("[service-discovery] Registered command: service.find");
}

if (require.main === module) {
  registerServiceDiscoveryCommands().catch(console.error);
}