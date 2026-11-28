// @ts-nocheck
import { describe, beforeAll, it, expect } from "vitest";
import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";
import * as consultationCommands from "../implementation/commands/consultation.commands.js";

describe("Consultation Handoff Commands", () => {
  beforeAll(async () => {
    Object.entries(consultationCommands).forEach(([commandKey, command]) => {
      if (typeof command === 'object' && 'name' in command) {
        const parts = command.name.split('.');
        const capabilityName = parts[0];
        const commandName = parts.slice(1).join('.');
        capabilityRegistry.register({ ...command, capability: capabilityName, name: commandName });
      }
    });

    global.testSessionId = "session-agent-001";
    global.testWorkId = "work-test-001";
  });

  it("should register all handoff commands in the capability registry", async () => {
    const initiateHandoffCommand = capabilityRegistry.get("consultation", "initiateHandoff");
    const acceptHandoffCommand = capabilityRegistry.get("consultation", "acceptHandoff");
    const completeHandoffCommand = capabilityRegistry.get("consultation", "completeHandoff");
    const getHandoffHistoryCommand = capabilityRegistry.get("consultation", "getHandoffHistory");

    expect(initiateHandoffCommand).toBeDefined();
    expect(acceptHandoffCommand).toBeDefined();
    expect(completeHandoffCommand).toBeDefined();
    expect(getHandoffHistoryCommand).toBeDefined();
  });

  it("should initiate handoff from agent to human", async () => {
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    const createResult = await createCommand.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      title: "Test Consultation for Handoff",
      description: "This is a test consultation for handoff",
    });
    expect(createResult).toBeDefined();
    const consultationId = createResult.id;

    const initiateHandoffCommand = capabilityRegistry.get("consultation", "initiateHandoff");
    expect(initiateHandoffCommand).toBeDefined();

    const initiateResult = await initiateHandoffCommand.execute({
      sessionId: global.testSessionId,
      consultationId,
      targetRole: "human",
      handoffContext: { reason: "Human input required", nextSteps: ["Review document", "Provide feedback"] },
    });
    expect(initiateResult).toBeDefined();
    expect(initiateResult.consultation.status).toBe("WAITING_FOR_HUMAN");
  });

  it("should accept handoff from human to agent", async () => {
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    const createResult = await createCommand.execute({
      sessionId: "session-test-001",
      workId: "work-test-002",
      title: "Test Consultation for Accept Handoff",
      description: "This is a test consultation for accepting handoff",
    });
    expect(createResult).toBeDefined();
    const consultationId = createResult.id;

    const initiateHandoffCommand = capabilityRegistry.get("consultation", "initiateHandoff");
    expect(initiateHandoffCommand).toBeDefined();

    const initiateResult = await initiateHandoffCommand.execute({
      sessionId: "session-test-001",
      consultationId,
      targetRole: "agent",
      handoffContext: { reason: "Agent execution required", nextSteps: ["Process request", "Generate report"] },
    });
    expect(initiateResult).toBeDefined();

    const acceptHandoffCommand = capabilityRegistry.get("consultation", "acceptHandoff");
    expect(acceptHandoffCommand).toBeDefined();

    const acceptResult = await acceptHandoffCommand.execute({
      sessionId: global.testSessionId,
      consultationId,
      acceptingParty: "agent",
    });
    expect(acceptResult).toBeDefined();
    expect(acceptResult.consultation.status).toBe("IN_PROGRESS");
  });

  it("should complete handoff with outcome recording", async () => {
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    const createResult = await createCommand.execute({
      sessionId: "session-test-002",
      workId: "work-test-003",
      title: "Test Consultation for Complete Handoff",
      description: "This is a test consultation for completing handoff",
    });
    expect(createResult).toBeDefined();
    const consultationId = createResult.id;

    const initiateHandoffCommand = capabilityRegistry.get("consultation", "initiateHandoff");
    expect(initiateHandoffCommand).toBeDefined();

    const initiateResult = await initiateHandoffCommand.execute({
      sessionId: global.testSessionId,
      consultationId,
      targetRole: "human",
      handoffContext: { reason: "Final review required", nextSteps: ["Approve", "Reject with comments"] },
    });
    expect(initiateResult).toBeDefined();

    const acceptHandoffCommand = capabilityRegistry.get("consultation", "acceptHandoff");
    expect(acceptHandoffCommand).toBeDefined();

    const acceptResult = await acceptHandoffCommand.execute({
      sessionId: "session-test-002",
      consultationId,
      acceptingParty: "human",
    });
    expect(acceptResult).toBeDefined();

    const completeHandoffCommand = capabilityRegistry.get("consultation", "completeHandoff");
    expect(completeHandoffCommand).toBeDefined();

    const completeResult = await completeHandoffCommand.execute({
      sessionId: "session-test-002",
      consultationId,
      outcome: "APPROVED",
      nextSteps: ["Proceed with implementation"],
    });
    expect(completeResult).toBeDefined();
    expect(completeResult.consultation.status).toBe("ACTIVE");
  });

  it("should retrieve handoff history for a consultation", async () => {
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    const createResult = await createCommand.execute({
      sessionId: "session-test-003",
      workId: "work-test-004",
      title: "Test Consultation for Handoff History",
      description: "This is a test consultation for handoff history",
    });
    expect(createResult).toBeDefined();
    const consultationId = createResult.id;

    const initiateHandoffCommand = capabilityRegistry.get("consultation", "initiateHandoff");
    expect(initiateHandoffCommand).toBeDefined();

    await initiateHandoffCommand.execute({
      sessionId: global.testSessionId,
      consultationId,
      targetRole: "human",
      handoffContext: { reason: "First handoff", nextSteps: ["Step 1"] },
    });

    const acceptHandoffCommand = capabilityRegistry.get("consultation", "acceptHandoff");
    expect(acceptHandoffCommand).toBeDefined();

    await acceptHandoffCommand.execute({
      sessionId: "session-test-003",
      consultationId,
      acceptingParty: "human",
    });

    const completeHandoffCommand = capabilityRegistry.get("consultation", "completeHandoff");
    expect(completeHandoffCommand).toBeDefined();

    await completeHandoffCommand.execute({
      sessionId: "session-test-003",
      consultationId,
      outcome: "COMPLETED",
      nextSteps: ["Step 2"],
    });

    const getHandoffHistoryCommand = capabilityRegistry.get("consultation", "getHandoffHistory");
    expect(getHandoffHistoryCommand).toBeDefined();

    const historyResult = await getHandoffHistoryCommand.execute({
      sessionId: "session-test-003",
      consultationId,
    });
    expect(historyResult).toBeDefined();
    expect(historyResult.history.length).toBeGreaterThanOrEqual(3);
  });
});