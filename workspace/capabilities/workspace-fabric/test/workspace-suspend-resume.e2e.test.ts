import { describe, it, expect } from "vitest";
import { UniversalWorkspaceService } from "../implementation/services/universal-workspace.service.js";
import { UniversalWorkspaceFaceService } from "../implementation/face.js";
import { AutonomyLevel } from "../implementation/face.js";

describe("Workspace Suspend/Resume Layer — End-to-End Verification", () => {
  const service = new UniversalWorkspaceService();
  const faceService = new UniversalWorkspaceFaceService();

  it("should transition workspace from EXECUTING to SUSPENDED correctly", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-suspend-001",
      tenantId: "tenant-suspend-001",
      actorId: "actor-suspend-001",
      workType: "business-work"
    });

    const provisioned = await service.provisionWorkspace(context);
    const executing = await service.executeWorkspace(provisioned);
    expect(executing.lifecycleState).toBe("EXECUTING");

    const suspended = await service.suspendWorkspace(executing, "User needs to pause work temporarily");
    expect(suspended.lifecycleState).toBe("SUSPENDED");
    expect(suspended.contextMetadata).toHaveProperty("suspendedAt");
    expect(suspended.contextMetadata).toHaveProperty("suspendReason");
    expect(suspended.contextMetadata.suspendReason).toBe("User needs to pause work temporarily");
  });

  it("should transition workspace from SUSPENDED back to EXECUTING correctly", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-resume-001",
      tenantId: "tenant-resume-001",
      actorId: "actor-resume-001",
      workType: "business-work"
    });

    const provisioned = await service.provisionWorkspace(context);
    const executing = await service.executeWorkspace(provisioned);
    const suspended = await service.suspendWorkspace(executing, "Temporary pause");
    expect(suspended.lifecycleState).toBe("SUSPENDED");

    const resumed = await service.resumeWorkspace(suspended);
    expect(resumed.lifecycleState).toBe("EXECUTING");
    expect(resumed.contextMetadata).toHaveProperty("resumedAt");
    expect(resumed.contextMetadata).toHaveProperty("resumeExecutionHash");
  });

  it("should reject suspend from non-EXECUTING state", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-suspend-002",
      tenantId: "tenant-suspend-002",
      actorId: "actor-suspend-002",
      workType: "business-work"
    });

    await expect(service.suspendWorkspace(context, "Test")).rejects.toThrow("Invalid transition from CONTEXT_RESOLVED to SUSPENDED");
  });

  it("should reject resume from non-SUSPENDED state without execution session", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-resume-002",
      tenantId: "tenant-resume-002",
      actorId: "actor-resume-002",
      workType: "business-work"
    });

    const provisioned = await service.provisionWorkspace(context);
    await expect(service.resumeWorkspace(provisioned)).rejects.toThrow("No execution session found in workspace context");
  });

  it("should execute suspend and resume through FACE actions correctly", async () => {
    const context = await faceService.executeFaceAction("workspace.initialize", {
      workspaceId: "workspace-suspend-resume-003",
      tenantId: "tenant-suspend-resume-003",
      actorId: "actor-suspend-resume-003",
      workType: "business-work"
    });

    const provisioned = await faceService.executeFaceAction("workspace.provision", { context });
    const executing = await faceService.executeFaceAction("workspace.execute", { context: provisioned });
    expect(executing.lifecycleState).toBe("EXECUTING");

    const suspended = await faceService.executeFaceAction("workspace.suspend", {
      context: executing,
      suspendReason: "FACE-initiated suspend"
    });
    expect(suspended.lifecycleState).toBe("SUSPENDED");

    const resumed = await faceService.executeFaceAction("workspace.resume", { context: suspended });
    expect(resumed.lifecycleState).toBe("EXECUTING");
  });

  it("should expose suspend and resume actions through FACE capability correctly", () => {
    const capabilities = faceService.getFaceCapabilities("actor-suspend-004", "tenant-suspend-004", AutonomyLevel.A2);
    expect(capabilities.capabilities).toContain("workspace.suspend");
    expect(capabilities.capabilities).toContain("workspace.resume");
  });

  it("should validate suspend and resume actions require A2 autonomy level", () => {
    const validationA1Suspend = faceService.validateFaceActionWithDetails("actor-suspend-005", "tenant-suspend-005", "workspace.suspend", {}, AutonomyLevel.A1);
    expect(validationA1Suspend.valid).toBe(false);

    const validationA1Resume = faceService.validateFaceActionWithDetails("actor-suspend-005", "tenant-suspend-005", "workspace.resume", {}, AutonomyLevel.A1);
    expect(validationA1Resume.valid).toBe(false);

    const validationA2Suspend = faceService.validateFaceActionWithDetails("actor-suspend-005", "tenant-suspend-005", "workspace.suspend", {}, AutonomyLevel.A2);
    expect(validationA2Suspend.valid).toBe(true);

    const validationA2Resume = faceService.validateFaceActionWithDetails("actor-suspend-005", "tenant-suspend-005", "workspace.resume", {}, AutonomyLevel.A2);
    expect(validationA2Resume.valid).toBe(true);
  });
});