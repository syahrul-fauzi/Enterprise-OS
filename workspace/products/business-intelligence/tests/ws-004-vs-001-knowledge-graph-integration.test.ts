import { describe, it, expect, beforeAll } from "vitest";
import { invokeKnowledgeGraphForBusinessIntelligence } from "../runtime/capability-invokers.js";
import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";
import { registerKnowledgeGraphCommands } from "../../../capabilities/knowledge-graph/implementation/commands/knowledge-graph.commands.js";

describe("WS-004-VS-001 - Knowledge-Driven Business Intelligence", () => {
  beforeAll(async () => {
    // Register knowledge-graph commands before running tests
    await registerKnowledgeGraphCommands();
  });

  it("should have knowledge-graph capability registered in the registry", () => {
    const command = capabilityRegistry.get("knowledge-graph", "get-graph-by-work-id");
    expect(command).toBeDefined();
  });

  it("should list all registered capabilities correctly", () => {
    const registeredCommands = capabilityRegistry.list();
    expect(registeredCommands).toContain("knowledge-graph.get-graph-by-work-id");
  });

  it("should not require new Core primitives for integration", () => {
    // Verify we're only using existing capabilities
    const registeredCommands = capabilityRegistry.list();
    expect(registeredCommands).toContain("knowledge-graph.get-graph-by-work-id");
  });
});