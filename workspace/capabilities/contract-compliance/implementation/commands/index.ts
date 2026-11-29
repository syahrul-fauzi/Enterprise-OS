import { capabilityRegistry } from "../../../../packages/core/kernel/src/registry/capability-command-registry.js";
import { verifyContractCompliance } from "./contract-compliance.commands.js";

export async function registerContractComplianceCommands() {
  capabilityRegistry.register(verifyContractCompliance);
  console.log("[contract-compliance] Registered command: verify");
}