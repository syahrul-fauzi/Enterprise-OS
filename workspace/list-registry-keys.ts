import { capabilityRegistry } from './packages/core/kernel/src/registry/capability-command-registry.js';
import { registerApiPlatformCapability } from './capabilities/api-platform/implementation/commands/index.js';
import { registerServiceDirectoryCapability } from './capabilities/service-directory/implementation/services/service-request.service.js';
import { registerWorkCoreCapability } from './capabilities/work-core/implementation/commands/work.commands.js';
import { registerIdentityCoreCapability } from './capabilities/identity/implementation/commands/index.js';
import { registerEvidenceRegistryCapability } from './capabilities/evidence-registry/implementation/commands/index.js';
import { registerValueMeteringCapability } from './products/value-metering/implementation/commands/value-metering.commands.js';
import { registerDealCoordinatorCapability } from './products/deal-coordinator/implementation/commands/deal-coordinator.commands.js';

// Register all capabilities
registerApiPlatformCapability();
registerServiceDirectoryCapability();
registerWorkCoreCapability();
registerIdentityCoreCapability();
registerEvidenceRegistryCapability();
registerValueMeteringCapability();
registerDealCoordinatorCapability();

// Get all registered keys
const allKeys = capabilityRegistry.list();
console.log(`Total registered keys: ${allKeys.length}`);
console.log("\nAll registered keys:");
allKeys.forEach((key, index) => {
  console.log(`${index + 1}. ${key}`);
});