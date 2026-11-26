// @ts-nocheck
import { describe, it, expect } from 'vitest';
import { UniversalWorkspaceFaceService } from '../implementation/face.js';

describe('workspace.list E2E capability', () => {
  it('should be registered in getAllActions() with correct metadata', async () => {
    const faceService = new UniversalWorkspaceFaceService();
    const allActions = (faceService as any).getAllActions();
    const listAction = allActions.find((a: any) => a.actionId === 'workspace.list');
    
    expect(listAction).toBeDefined();
    expect(listAction.actionType).toBe('list');
    expect(listAction.requiredAutonomy).toBe('A0');
    expect(listAction.authorizationRequired).toBe(false);
    expect(listAction.evidenceRequired).toBe(false);
    expect(listAction.label).toBe('List Workspaces');
  });

  it('should have LIST domain view defined with correct filters', async () => {
    const faceService = new UniversalWorkspaceFaceService();
    const domainViews = (faceService as any).getDomainViews();
    const listView = domainViews.find((v: any) => v.viewType === 'LIST');
    
    expect(listView).toBeDefined();
    expect(listView.availableColumns).toEqual(expect.arrayContaining(['workspaceId', 'tenantId', 'lifecycleState', 'isolationLevel', 'createdAt']));
    expect(listView.filters).toEqual(expect.arrayContaining(['lifecycleState', 'isolationLevel', 'tenantId']));
    expect(listView.sortOptions).toEqual(expect.arrayContaining(['createdAt', 'lifecycleState', 'isolationLevel']));
  });

  it('should validate workspace.list action for A0 autonomy level', async () => {
    const faceService = new UniversalWorkspaceFaceService();
    
    const isValidA0 = faceService.validateFaceAction('workspace.list', 'test-actor', 'test-tenant', 'A0');
    expect(isValidA0).toBe(true);
    
    const isValidA1 = faceService.validateFaceAction('workspace.list', 'test-actor', 'test-tenant', 'A1');
    expect(isValidA1).toBe(true);
  });

  it('should return correct action metadata from validation', async () => {
    const faceService = new UniversalWorkspaceFaceService();
    const validation = faceService.validateFaceActionWithDetails('test-actor', 'test-tenant', 'workspace.list', {}, 'A0');
    
    expect(validation.valid).toBe(true);
    expect(validation.actionId).toBe('workspace.list');
    expect(validation.evidenceRequired).toBe(false);
  });

  it('should be included in getAvailableActions for A0 autonomy', async () => {
    const faceService = new UniversalWorkspaceFaceService();
    const availableActions = (faceService as any).getAvailableActions('A0');
    const hasListAction = availableActions.some((a: any) => a.actionId === 'workspace.list');
    
    expect(hasListAction).toBe(true);
  });
});