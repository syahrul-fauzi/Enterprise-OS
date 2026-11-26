import { describe, it, expect } from 'vitest';
import { UniversalWorkspaceService } from '../implementation/services/universal-workspace.service.js';
import { WorkspaceResolutionService } from '../implementation/services/workspace-resolution.service.js';

describe("Workspace Resolution Layer — End-to-End Verification", () => {
  const service = new UniversalWorkspaceService();
  const resolutionService = new WorkspaceResolutionService();

  it("should initialize workspace context with provider resolution", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-res-001",
      tenantId: "tenant-res-001",
      actorId: "actor-res-001",
      workType: "business-work"
    });

    expect(context.lifecycleState).toBe("CONTEXT_RESOLVED");
    expect(context.isolationLevel).toBe("TENANT_ISOLATED");
    expect(context.selectedProvider).toBeDefined();
    expect(context.contextMetadata.selectedProviderType).toBe("local");
  });

  it("should resolve git-worktree provider for read-only work type", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-res-002",
      tenantId: "tenant-res-002",
      actorId: "actor-res-002",
      workType: "read-only-research"
    });

    expect(context.lifecycleState).toBe("CONTEXT_RESOLVED");
    expect(context.isolationLevel).toBe("READ_ONLY_REUSE");
    expect(context.contextMetadata.selectedProviderType).toBe("git-worktree");
  });

  it("should resolve container provider for complex execution work type", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-res-003",
      tenantId: "tenant-res-003",
      actorId: "actor-res-003",
      workType: "complex-execution"
    });

    expect(context.lifecycleState).toBe("CONTEXT_RESOLVED");
    expect(context.isolationLevel).toBe("RUNTIME_ISOLATED");
    expect(context.contextMetadata.selectedProviderType).toBe("container");
  });

  it("should resolve external provider for external system work type", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-res-004",
      tenantId: "tenant-res-004",
      actorId: "actor-res-004",
      workType: "external-system"
    });

    expect(context.lifecycleState).toBe("CONTEXT_RESOLVED");
    expect(context.isolationLevel).toBe("EXTERNAL_ENVIRONMENT");
    expect(context.contextMetadata.selectedProviderType).toBe("external");
  });

  it("should provision workspace with resolved provider", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-res-005",
      tenantId: "tenant-res-005",
      actorId: "actor-res-005",
      workType: "document-analysis"
    });

    const provisioned = await service.provisionWorkspace(context);

    expect(provisioned.lifecycleState).toBe("READY");
    expect(provisioned.contextMetadata.runtimeId).toBeDefined();
    expect(provisioned.contextMetadata.isolationHash).toBeDefined();
    expect(provisioned.contextMetadata.provisionedBy).toBeDefined();
  });

  it("should verify workspace isolation with resolved provider", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-res-006",
      tenantId: "tenant-res-006",
      actorId: "actor-res-006",
      workType: "business-work"
    });

    const provisioned = await service.provisionWorkspace(context);
    const verification = await service.verifyWorkspaceIsolation(provisioned);

    expect(verification.valid).toBe(true);
    expect(verification.checks).toContain("tenant_boundary_enforced");
  });

  it("should maintain lifecycle transition rules with resolution", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-res-007",
      tenantId: "tenant-res-007",
      actorId: "actor-res-007",
      workType: "read-only-research"
    });

    expect(context.lifecycleState).toBe("CONTEXT_RESOLVED");
    expect(context.contextMetadata.lifecycleTransition.from).toBe("REQUESTED");
    expect(context.contextMetadata.lifecycleTransition.to).toBe("CONTEXT_RESOLVED");
  });
});