import { describe, it, expect } from 'vitest';
import { UniversalWorkspaceService } from '../implementation/services/universal-workspace.service.js';
import { UniversalWorkspaceFaceService } from '../implementation/face.js';

describe('Workspace Archive Layer — End-to-End Verification', () => {
  const service = new UniversalWorkspaceService();
  const faceService = new UniversalWorkspaceFaceService();

  it('should transition workspace from ACCEPTED to ARCHIVED correctly', async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: 'workspace-archive-001',
      tenantId: 'tenant-archive-001',
      actorId: 'actor-archive-001',
      workType: 'business-work'
    });

    const provisioned = await service.provisionWorkspace(context);
    const executing = await service.executeWorkspace(provisioned);
    const finalizing = await service.transitionLifecycle(executing, "FINALIZING");
    const verification = await service.transitionLifecycle(finalizing, "VERIFICATION");
    const accepted = await service.transitionLifecycle(verification, "ACCEPTED");
    const archived = await service.archiveWorkspace(accepted, 'Test archive reason');

    expect(archived.lifecycleState).toBe('ARCHIVED');
    expect(archived.contextMetadata.archivedAt).toBeDefined();
    expect(archived.contextMetadata.archiveReason).toBe('Test archive reason');
  });

  it('should reject archive from non-ACCEPTED/RETAINED state', async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: 'workspace-archive-002',
      tenantId: 'tenant-archive-002',
      actorId: 'actor-archive-002',
      workType: 'business-work'
    });

    await expect(service.archiveWorkspace(context, 'Test archive')).rejects.toThrow("Invalid transition from CONTEXT_RESOLVED to ARCHIVED");
  });

  it('should execute archive through FACE action correctly', async () => {
    const context = await service.initializeWorkspaceContext({
      workspaceId: 'workspace-archive-003',
      tenantId: 'tenant-archive-003',
      actorId: 'actor-archive-003',
      workType: 'business-work'
    });

    const provisioned = await service.provisionWorkspace(context);
    const executing = await service.executeWorkspace(provisioned);
    const finalizing = await service.transitionLifecycle(executing, "FINALIZING");
    const verification = await service.transitionLifecycle(finalizing, "VERIFICATION");
    const accepted = await service.transitionLifecycle(verification, "ACCEPTED");

    const archived = await faceService.executeFaceAction('workspace.archive', {
      actorId: 'actor-archive-003',
      context: accepted,
      archiveReason: 'FACE-initiated archive'
    });

    expect(archived.lifecycleState).toBe('ARCHIVED');
  });

  it('should expose archive action through FACE capability correctly', () => {
    const allActions = faceService.getAllActions();
    const archiveAction = allActions.find(a => a.actionType === 'archive');
    
    expect(archiveAction).toBeDefined();
    expect(archiveAction?.actionId).toBe('workspace.archive');
    expect(archiveAction?.requiredAutonomy).toBe('A3');
    expect(archiveAction?.authorizationRequired).toBe(true);
    expect(archiveAction?.evidenceRequired).toBe(true);
  });

  it('should validate archive action requires A3 autonomy level', () => {
    const allowedA2 = faceService.validateFaceAction('workspace.archive', 'actor-test', 'tenant-test', 'A2');
    const allowedA3 = faceService.validateFaceAction('workspace.archive', 'actor-test', 'tenant-test', 'A3');
    
    expect(allowedA2).toBe(false);
    expect(allowedA3).toBe(true);
  });
});