import { describe, it, expect } from "vitest";
import invokeCapability from "../runtime/capability-invokers.js";
import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";

describe("WS-004-VS-002 Service Discovery Expansion", () => {
  beforeAll(async () => {
    // Ensure service-discovery commands are registered
    await import("../../capabilities/service-discovery/implementation/commands/service-discovery.commands.js");
  });

  it("G1: service-discovery capability remains canonical owner", async () => {
    const command = capabilityRegistry.get("service-discovery", "service.find");
    expect(command).toBeDefined();
    expect(command.capability).toBe("service-discovery");
  });

  it("G2: Existing discovery contract is used", async () => {
    const command = capabilityRegistry.get("service-discovery", "service.find");
    expect(command.schema.input).toBeDefined();
    expect(command.schema.output).toBeDefined();
  });

  it("G5: Real discovery query from deal-coordinator consumer", async () => {
    const result = await invokeCapability("service-discovery", "service.find", {
      category: "commercial",
      requirement: "provider for commercial negotiation",
      limit: 5
    });
    
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("G6: Discovery results are relevant to user requirement", async () => {
    const results = await invokeCapability("service-discovery", "service.find", {
      category: "commercial",
      requirement: "provider for commercial negotiation",
      limit: 5
    });
    
    results.forEach(service => {
      expect(service.category).toBe("commercial");
      expect(service.relevanceScore).toBeGreaterThan(0);
    });
  });

  it("G7: Provider/result provenance is available", async () => {
    const results = await invokeCapability("service-discovery", "service.find", {
      category: "commercial",
      requirement: "provider for commercial negotiation",
      limit: 5
    });
    
    results.forEach(service => {
      expect(service.provider).toBeDefined();
      expect(service.provider.id).toBeDefined();
      expect(service.provider.name).toBeDefined();
    });
  });

  it("G8: E2E execution and evidence pass", async () => {
    const startTime = Date.now();
    const results = await invokeCapability("service-discovery", "service.find", {
      category: "commercial",
      requirement: "provider for commercial negotiation",
      limit: 5
    });
    const endTime = Date.now();
    
    expect(results).toBeDefined();
    expect(endTime - startTime).toBeLessThan(500); // Execution under 500ms
  });
});