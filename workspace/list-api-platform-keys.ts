import { capabilityRegistry } from './packages/core/kernel/src/registry/capability-command-registry.js';
import { registerApiPlatformCapability } from './capabilities/api-platform/implementation/commands/index.js';

// Register api-platform capability
registerApiPlatformCapability();

// Get all registered keys
const allKeys = capabilityRegistry.list();
console.log(`Total registered keys: ${allKeys.length}`);
console.log("\nAll registered keys:");
allKeys.forEach((key, index) => {
  console.log(`${index + 1}. ${key}`);
});