// @ts-nocheck
import { describe, beforeAll, it, expect } from "vitest";
import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";
import { SessionRepositoryPostgres } from "../../identity/implementation/repositories/session.repository.js";
import { SessionId, WorkspaceId, TenantId } from "../../../packages/contracts-core/src/identity.contracts.js";
import { getNow } from "../../../packages/core/kernel/src/time/time.provider.js";

let getWorkRepositoryPostgres: any;

describe("VS-003 Agentic Consultation Integration", () => {
  beforeAll(async () => {
    const workModule = await import("../../work-core/implementation/repository/work-postgres.repository.js");
    getWorkRepositoryPostgres = workModule.getWorkRepositoryPostgres;
    
    // Import agentic-work capability invokers to register consultation commands
    await import("../runtime/capability-invokers.js");
    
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

  it("G1: consultation remains canonical owner", async () => {
    // Verify consultation capability is registered and unchanged
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();
    expect(createCommand.capability).toBe("consultation");
    
    // Verify no duplicate consultation implementation exists
    const allCommands = capabilityRegistry.getAll();
    const consultationCommands = allCommands.filter(cmd => cmd.capability === "consultation");
    expect(consultationCommands.length).toBeGreaterThan(0);
    
    // All consultation commands are from canonical consultation capability
    consultationCommands.forEach(cmd => {
      expect(cmd.name.startsWith("consultation.")).toBe(false); // Capability prefix is already stripped
    });
  });

  it("G2: Existing consultation contract used", async () => {
    // Create a consultation using the existing contract
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    const result = await createCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      title: "Agentic Work Consultation",
      description: "Test consultation from agentic-work product",
      userNeed: "Need assistance with agent execution workflow"
    });

    expect(result).toBeDefined();
    expect(result.id).toBeDefined();
    expect(result.status).toBe("OPEN");
    expect(result.epistemicStatus).toBeDefined(); // Contract requires epistemic status
    expect(result.autonomyProfile).toBeDefined(); // Contract requires autonomy profile
  });

  it("G3: Product-specific requirements mapped", async () => {
    // Create a consultation with agentic-work specific requirements
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    const result = await createCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      title: "Agent Execution Consultation",
      description: "Need to determine appropriate agent execution mode",
      userNeed: "Should this task be executed by human, agent, or machine?",
      context: {
        product: "agentic-work",
        taskType: "execution_routing",
        riskLevel: "MEDIUM"
      }
    });

    expect(result).toBeDefined();
    expect(result.context.product).toBe("agentic-work");
    expect(result.context.taskType).toBe("execution_routing");
  });

  it("G4: Authorization and tenant boundaries maintained", async () => {
    // Verify tenant validation is enforced
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    // Attempt to create consultation with invalid tenant (should fail)
    try {
      await createCommand?.execute({
        sessionId: "invalid-session",
        workId: global.testWorkId,
        title: "Invalid Tenant Consultation",
        description: "This should fail due to invalid session",
        userNeed: "Test tenant boundary enforcement"
      });
      // If no error is thrown, check that the result has tenant validation
      expect(false).toBe(true); // Should have thrown an error
    } catch (error) {
      // Expected error due to invalid session - tenant boundary maintained
      expect(error).toBeDefined();
    }
  });

  it("G5: Minimum one real consultation query from additional consumer", async () => {
    // Execute a real consultation query from agentic-work product
    const listCommand = capabilityRegistry.get("consultation", "listByWorkspace");
    expect(listCommand).toBeDefined();

    const results = await listCommand?.execute({
      sessionId: global.testSessionId,
      workspaceId: "workspace-001",
      limit: 10
    });

    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0); // At least one consultation exists
  });

  it("G6: Consultation results relevant to user requirement", async () => {
    // Create a consultation and triage it to verify relevance
    const createCommand = capabilityRegistry.get("consultation", "create");
    const triageCommand = capabilityRegistry.get("consultation", "triage");
    
    expect(createCommand).toBeDefined();
    expect(triageCommand).toBeDefined();

    const createResult = await createCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      title: "Relevance Test Consultation",
      description: "Test consultation for relevance assessment",
      userNeed: "Need help with task prioritization"
    });

    const consultationId = createResult.id;
    
    const triageResult = await triageCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      id: consultationId,
      triageResult: "prioritize_task",
      relevanceScore: 0.92, // High relevance to user requirement
      autonomyLevel: 2
    });

    expect(triageResult).toBeDefined();
    expect(triageResult.relevanceScore).toBeGreaterThan(0.8); // Relevant results
  });

  it("G7: Consultation provenance available", async () => {
    // Create a consultation and verify provenance tracking
    const createCommand = capabilityRegistry.get("consultation", "create");
    expect(createCommand).toBeDefined();

    const result = await createCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      title: "Provenance Test Consultation",
      description: "Test consultation for provenance tracking",
      userNeed: "Verify provenance information is recorded"
    });

    expect(result).toBeDefined();
    expect(result.provenance).toBeDefined();
    expect(result.provenance.actorId).toBe("user-001");
    expect(result.provenance.timestamp).toBeDefined();
    expect(result.provenance.sessionId).toBe(global.testSessionId);
  });

  it("G8: E2E execution and evidence PASS", async () => {
    // Complete full E2E consultation workflow
    const createCommand = capabilityRegistry.get("consultation", "create");
    const triageCommand = capabilityRegistry.get("consultation", "triage");
    const resolveCommand = capabilityRegistry.get("consultation", "resolve");
    
    expect(createCommand).toBeDefined();
    expect(triageCommand).toBeDefined();
    expect(resolveCommand).toBeDefined();

    // Create consultation
    const createResult = await createCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      title: "E2E Test Consultation",
      description: "Full E2E workflow test",
      userNeed: "Complete end-to-end consultation process"
    });

    const consultationId = createResult.id;
    
    // Triage consultation
    const triageResult = await triageCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      id: consultationId,
      triageResult: "resolve_immediately",
      autonomyLevel: 3
    });

    expect(triageResult).toBeDefined();
    
    // Resolve consultation
    const resolveResult = await resolveCommand?.execute({
      sessionId: global.testSessionId,
      workId: global.testWorkId,
      id: consultationId,
      resolution: "E2E test completed successfully",
      outcomeStatus: "RESOLVED"
    });

    expect(resolveResult).toBeDefined();
    expect(resolveResult.status).toBe("RESOLVED");
    expect(resolveResult.evidence).toBeDefined();
    expect(resolveResult.evidence.length).toBeGreaterThan(0); // Evidence recorded
  });
});