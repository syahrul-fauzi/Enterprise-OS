// @ts-nocheck
import { describe, beforeAll, it, expect } from "vitest";
import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";
import * as consultationCommands from "../implementation/commands/consultation.commands.js";
import { SessionRepositoryPostgres } from "../../identity/implementation/repositories/session.repository.js";
import { SessionId, WorkspaceId, TenantId } from "../../../packages/contracts-core/src/identity.contracts.js";
import { getNow } from "../../../packages/core/kernel/src/time/time.provider.js";

let getWorkRepositoryPostgres: any;

describe("Agentic Consultation Capability", () => {
  beforeAll(async () => {
    const workModule = await import("../../work-core/implementation/repository/work-postgres.repository.js");
    getWorkRepositoryPostgres = workModule.getWorkRepositoryPostgres;
    
    // Register consultation commands with correct capability structure
    Object.entries(consultationCommands).forEach(([commandKey, command]) => {
      if (typeof command === 'object' && 'name' in command) {
        const parts = command.name.split('.');
        const capabilityName = parts[0];
        const commandName = parts.slice(1).join('.');
        capabilityRegistry.register({ ...command, capability: capabilityName, name: commandName });
      }
    });
    
    // Use existing test session from seed data
    // Session ID: session-test-001, actorId: user-001, workspaceId: workspace-001
    global.testSessionId = "session-test-001";

    // Create test Work using existing workspace from seed session
    const workRepository = await getWorkRepositoryPostgres();
    const testWork = await workRepository.create({
      tenantId: TenantId("tenant-001"),
      workspaceId: WorkspaceId("workspace-001"),
      actorId: "user-001",
      status: "OPEN",
      context: {}
    });
    global.testWorkId = testWork.id;
  });

  it("should register consultation commands successfully", async () => {
    const createCommand = capabilityRegistry.get("consultation", "create");
    const triageCommand = capabilityRegistry.get("consultation", "triage");
    const listCommand = capabilityRegistry.get("consultation", "listByWorkspace");

    expect(createCommand).toBeDefined();
    expect(triageCommand).toBeDefined();
    expect(listCommand).toBeDefined();

    // All consultation commands registered successfully
  });

  it("should create a consultation with valid context", async () => {
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    const result = await createCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      title: "Test Consultation",
      description: "Test consultation description",
      userNeed: "Test consultation need"
    });

    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    expect(result.status).toBe("OPEN");
  });

  it("should triage a consultation with correct autonomy level", async () => {
    // First create a consultation to triage
    const createCommand = capabilityRegistry.get("consultation", "create");
    const createResult = await createCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      title: "Test Consultation for Triage",
      description: "Test consultation description",
      userNeed: "Test consultation need"
    });
    const consultationId = createResult.id;
    
    const triageCommand = capabilityRegistry.get("consultation", "triage");
    expect(triageCommand).toBeDefined();

    const triageResult = await triageCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      id: consultationId,
      triageResult: "create_requirement",
      linkedWorkItemId: "test-work-item-001",
      autonomyLevel: 3
    });

    expect(triageResult).toBeDefined();
    expect(triageResult.autonomyLevel).toBe(3);
  });
});