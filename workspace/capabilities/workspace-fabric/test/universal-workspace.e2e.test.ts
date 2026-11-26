import { describe, it, expect } from 'vitest';
import { UniversalWorkspaceService } from '../implementation/services/universal-workspace.service.js';

describe("Universal Workspace Fabric — End-to-End Verification", () => {
  const service = new UniversalWorkspaceService();

  it("should initialize workspace context with correct isolation policy", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-001",
      tenantId: "tenant-001",
      actorId: "actor-001",
      workType: "business-work"
    });

    expect(context.lifecycleState).toBe("CONTEXT_RESOLVED");
    expect(context.isolationLevel).toBe("TENANT_ISOLATED");
    expect(context.selectedProvider).toBeDefined();
    expect(context.contextMetadata.workType).toBe("business-work");
  });

  it("should provision workspace and transition lifecycle correctly", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-002",
      tenantId: "tenant-002",
      actorId: "actor-002",
      workType: "complex-execution"
    });

    const provisioned = await service.provisionWorkspace(context);

    expect(provisioned.lifecycleState).toBe("READY");
    expect(provisioned.selectedProvider).toBeDefined();
    expect(provisioned.contextMetadata.runtimeId).toBeDefined();
    expect(provisioned.contextMetadata.isolationHash).toBeDefined();
    expect(provisioned.contextMetadata.provisionedBy).toBeDefined();
    expect(provisioned.contextMetadata.provisionedAt).toBeDefined();
  });

  it("should verify workspace isolation using existing runtime service", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-003",
      tenantId: "tenant-003",
      actorId: "actor-003",
      workType: "document-analysis"
    });

    const provisioned = await service.provisionWorkspace(context);
    const verification = await service.verifyWorkspaceIsolation(provisioned);

    expect(verification.valid).toBe(true);
    expect(verification.checks).toContain("tenant_boundary_enforced");
    expect(verification.checks).toContain("no_cross_tenant_access");
    expect(verification.checks).toContain("resource_quota_enforced");
    expect(verification.checks).toContain("isolation_hash_valid");
  });

  it("should enforce workspace lifecycle transition rules", async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: "workspace-004",
      tenantId: "tenant-004",
      actorId: "actor-004",
      workType: "read-only-research"
    });

    expect(context.lifecycleState).toBe("CONTEXT_RESOLVED");
    expect(context.selectedProvider).toBeDefined();

    const transition = context.contextMetadata.lifecycleTransition;
    expect(transition.from).toBe("REQUESTED");
    expect(transition.to).toBe("CONTEXT_RESOLVED");
  });
});