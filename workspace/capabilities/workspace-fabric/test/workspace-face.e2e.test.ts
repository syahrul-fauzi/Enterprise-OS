import { describe, it, expect } from 'vitest';
import { UniversalWorkspaceFaceService } from '../implementation/face.js';

describe("Universal Workspace FACE — End-to-End Verification", () => {
  const faceService = new UniversalWorkspaceFaceService();

  it("should expose workspace capability with correct actions", () => {
    const capability = faceService.exposeFaceCapability();
    
    expect(capability.capabilityId).toBe("workspace-fabric");
    expect(capability.actions).toHaveLength(3);
    expect(capability.actions.map(a => a.actionId)).toContain("workspace.initialize");
    expect(capability.actions.map(a => a.actionId)).toContain("workspace.provision");
    expect(capability.actions.map(a => a.actionId)).toContain("workspace.verify");
  });

  it("should return correct domain view for actor", () => {
    const view = faceService.getFaceForWorkspace("actor-001", "tenant-001");
    
    expect(view.actorId).toBe("actor-001");
    expect(view.tenantId).toBe("tenant-001");
    expect(view.availableActions).toHaveLength(2);
    expect(view.availableActions.map(a => a.actionType)).toContain("initialize");
    expect(view.availableActions.map(a => a.actionType)).toContain("list");
  });

  it("should validate allowed face actions correctly", () => {
    expect(faceService.validateFaceAction("workspace.initialize", "actor-001", "tenant-001")).toBe(true);
    expect(faceService.validateFaceAction("workspace.provision", "actor-001", "tenant-001")).toBe(true);
    expect(faceService.validateFaceAction("workspace.verify", "actor-001", "tenant-001")).toBe(true);
    expect(faceService.validateFaceAction("workspace.archive", "actor-001", "tenant-001")).toBe(true);
    expect(faceService.validateFaceAction("invalid.action", "actor-001", "tenant-001")).toBe(false);
  });

  it("should execute initialize action through FACE correctly", () => {
    const result = faceService.executeFaceAction("workspace.initialize", {
      workspaceId: "workspace-face-001",
      tenantId: "tenant-001",
      actorId: "actor-001",
      workType: "business-work"
    });

    expect(result).toHaveProperty("lifecycleState", "CONTEXT_RESOLVED");
    expect(result).toHaveProperty("selectedProvider", "PAPERCLIP");
  });
});