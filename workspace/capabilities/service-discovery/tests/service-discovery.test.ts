import { describe, it, expect, beforeAll } from "vitest";
import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";
import { registerServiceDiscoveryCommands } from "../implementation/commands/service-discovery.commands.ts";

describe("Service Discovery Capability", () => {
  beforeAll(async () => {
    await registerServiceDiscoveryCommands();
  });

  it("should register service.find command", async () => {
    const command = capabilityRegistry.get("service-discovery", "service.find");
    expect(command).toBeDefined();
    expect(command?.capability).toBe("service-discovery");
    expect(command?.name).toBe("service.find");
    console.log("[service-discovery.test] ✅ Command service.find registered successfully");
  });

  it("should return matching services when querying with category", async () => {
    const command = capabilityRegistry.get("service-discovery", "service.find");
    const result = await command?.execute({ category: "legal" });
    
    expect(result).toBeDefined();
    expect(result.services).toBeInstanceOf(Array);
    expect(result.services.length).toBeGreaterThan(0);
    expect(result.services.every((s: any) => s.category === "legal")).toBe(true);
    console.log("[service-discovery.test] ✅ Category filtering works correctly");
  });

  it("should return limited results when limit is provided", async () => {
    const command = capabilityRegistry.get("service-discovery", "service.find");
    const result = await command?.execute({ limit: 2 });
    
    expect(result).toBeDefined();
    expect(result.services.length).toBeLessThanOrEqual(2);
    console.log("[service-discovery.test] ✅ Limit parameter works correctly");
  });
});