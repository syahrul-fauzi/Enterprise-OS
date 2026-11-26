import { describe, it, expect } from "vitest";
import { UniversalWorkspaceService } from "../implementation/services/universal-workspace.service.js";
import { UniversalWorkspaceFaceService } from "../implementation/face.js";
import { AutonomyLevel } from "../implementation/face.js";

describe("Workspace Execution Layer — End-to-End Verification", () => {
  const service = new UniversalWorkspaceService();
  const faceService = new UniversalWorkspaceFaceService();

  it("should transition workspace from READY to EXECUTING correctly", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-exec-001",
      tenantId: "tenant-exec-001",
      actorId: "actor-exec-001",
      workType: "business-work"
    });

    const provisioned = await service.provisionWorkspace(context);
    expect(provisioned.lifecycleState).toBe("READY");

    const executing = await service.executeWorkspace(provisioned);
    expect(executing.lifecycleState).toBe("EXECUTING");
    expect(executing.contextMetadata).toHaveProperty("executionSessionId");
    expect(executing.contextMetadata).toHaveProperty("executionHash");
    expect(executing.contextMetadata).toHaveProperty("executionStartedAt");
  });

  it("should reject execution from non-READY state", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-exec-002",
      tenantId: "tenant-exec-002",
      actorId: "actor-exec-002",
      workType: "complex-execution"
    });

    await expect(service.executeWorkspace(context)).rejects.toThrow("Invalid transition from CONTEXT_RESOLVED to EXECUTING");
  });

  it("should execute workspace through FACE action correctly", async () => {
    const context = await faceService.executeFaceAction("workspace.initialize", {
      workspaceId: "workspace-exec-003",
      tenantId: "tenant-exec-003",
      actorId: "actor-exec-003",
      workType: "business-work"
    });

    const provisioned = await faceService.executeFaceAction("workspace.provision", {
      context
    });

    const executing = await faceService.executeFaceAction("workspace.execute", {
      context: provisioned
    });

    expect(executing.lifecycleState).toBe("EXECUTING");
    expect(executing.contextMetadata).toHaveProperty("executionSessionId");
    expect(executing.contextMetadata).toHaveProperty("executionHash");
    expect(executing.contextMetadata).toHaveProperty("executionStartedAt");
  });

  it("should expose execute action through FACE capability correctly", () => {
    const capabilities = faceService.getFaceCapabilities("actor-exec-004", "tenant-exec-004", AutonomyLevel.A2);
    expect(capabilities.capabilities).toContain("workspace.execute");
  });

  it("should validate execute action requires A2 autonomy level", () => {
    const validationA1 = faceService.validateFaceActionWithDetails("actor-exec-005", "tenant-exec-005", "workspace.execute", {}, AutonomyLevel.A1);
    expect(validationA1.valid).toBe(false);

    const validationA2 = faceService.validateFaceActionWithDetails("actor-exec-005", "tenant-exec-005", "workspace.execute", {}, AutonomyLevel.A2);
    expect(validationA2.valid).toBe(true);
  });
});