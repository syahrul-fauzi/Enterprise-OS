import { describe, it, expect } from 'vitest';
import { UniversalWorkspaceFaceService, AutonomyLevel } from '../implementation/face.js';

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

  it("should execute initialize action through FACE correctly", async () => {
    const result = await faceService.executeFaceAction("workspace.initialize", {
      workspaceId: "workspace-face-001",
      tenantId: "tenant-001",
      actorId: "actor-001",
      workType: "business-work"
    });

    expect(result).toHaveProperty("lifecycleState", "CONTEXT_RESOLVED");
    expect(result).toHaveProperty("selectedProvider", "local-provider");
  });

  it("should execute provision action through FACE correctly", async () => {
    const context = await faceService.executeFaceAction("workspace.initialize", {
      workspaceId: "workspace-face-002",
      tenantId: "tenant-002",
      actorId: "actor-002",
      workType: "complex-execution"
    });

    const provisioned = await faceService.executeFaceAction("workspace.provision", {
      context
    });

    expect(provisioned).toHaveProperty("lifecycleState", "READY");
    expect(provisioned.contextMetadata).toHaveProperty("runtimeId");
    expect(provisioned.contextMetadata).toHaveProperty("provisionedBy");
    expect(provisioned.contextMetadata.provisionedBy).toBe("container-provider");
  });

  it("should execute verify action through FACE correctly", async () => {
    const context = await faceService.executeFaceAction("workspace.initialize", {
      workspaceId: "workspace-face-003",
      tenantId: "tenant-003",
      actorId: "actor-003",
      workType: "business-work"
    });

    const provisioned = await faceService.executeFaceAction("workspace.provision", {
      context
    });

    const verification = await faceService.executeFaceAction("workspace.verify", {
      context: provisioned
    });

    expect(verification).toHaveProperty("valid", true);
    expect(verification.checks).toContain("tenant_boundary_enforced");
    expect(verification.checks).toContain("no_cross_tenant_access");
  });

  it("should filter capabilities by autonomy level correctly", () => {
    const a0Capabilities = faceService.getFaceCapabilities("actor-001", "tenant-001", AutonomyLevel.A0);
    expect(a0Capabilities.capabilities).toHaveLength(1);
    expect(a0Capabilities.capabilities).toContain("workspace.list");

    const a1Capabilities = faceService.getFaceCapabilities("actor-001", "tenant-001", AutonomyLevel.A1);
    expect(a1Capabilities.capabilities).toHaveLength(2);
    expect(a1Capabilities.capabilities).toContain("workspace.list");
    expect(a1Capabilities.capabilities).toContain("workspace.verify");

    const a2Capabilities = faceService.getFaceCapabilities("actor-001", "tenant-001", AutonomyLevel.A2);
    expect(a2Capabilities.capabilities).toHaveLength(7);
    expect(a2Capabilities.capabilities).toContain("workspace.initialize");
    expect(a2Capabilities.capabilities).toContain("workspace.provision");
    expect(a2Capabilities.capabilities).toContain("workspace.execute");
    expect(a2Capabilities.capabilities).toContain("workspace.suspend");
    expect(a2Capabilities.capabilities).toContain("workspace.resume");

    const a3Capabilities = faceService.getFaceCapabilities("actor-001", "tenant-001", AutonomyLevel.A3);
    expect(a3Capabilities.capabilities).toHaveLength(8);
    expect(a3Capabilities.capabilities).toContain("workspace.archive");
  });

  it("should validate face action with detailed results", () => {
    const validResult = faceService.validateFaceActionWithDetails("actor-001", "tenant-001", "workspace.initialize", {}, AutonomyLevel.A2);
    expect(validResult.valid).toBe(true);
    expect(validResult.evidenceRequired).toBe(true);

    const invalidResult = faceService.validateFaceActionWithDetails("actor-001", "tenant-001", "workspace.archive", {}, AutonomyLevel.A2);
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.reason).toBeDefined();
  });

  it("should record and list face interactions correctly", () => {
    const interaction1 = faceService.recordFaceInteraction({
      actorId: "actor-001",
      actionId: "workspace.initialize",
      parameters: { workspaceId: "test-001" },
      result: { success: true }
    });

    const interaction2 = faceService.recordFaceInteraction({
      actorId: "actor-001",
      actionId: "workspace.list",
      parameters: {},
      result: { count: 5 }
    });

    const interactions = faceService.listFaceInteractions("actor-001");
    expect(interactions.total).toBeGreaterThanOrEqual(2);
    expect(interactions.interactions.some(i => i.action === "workspace.initialize")).toBe(true);
    expect(interactions.interactions.some(i => i.action === "workspace.list")).toBe(true);
  });

  it("should expose capability for actor with autonomy check", () => {
    const allowedResult = faceService.exposeFaceCapabilityForActor("actor-001", "tenant-001", "workspace.list", AutonomyLevel.A0);
    expect(allowedResult.allowed).toBe(true);

    const deniedResult = faceService.exposeFaceCapabilityForActor("actor-001", "tenant-001", "workspace.archive", AutonomyLevel.A2);
    expect(deniedResult.allowed).toBe(false);
  });

  it("should return correct domain views for face", () => {
    const view = faceService.getFaceForWorkspace("actor-001", "tenant-001", AutonomyLevel.A0);
    expect(view.domainViews).toHaveLength(2);
    expect(view.domainViews.map(v => v.viewType)).toContain("LIST");
    expect(view.domainViews.map(v => v.viewType)).toContain("DETAIL");
    
    const listView = view.domainViews.find(v => v.viewType === "LIST");
    expect(listView?.availableColumns).toContain("workspaceId");
    expect(listView?.filters).toContain("lifecycleState");
  });
});