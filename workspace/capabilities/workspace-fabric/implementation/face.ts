import { UniversalWorkspaceService } from './services/universal-workspace.service.js';
import { WorkspaceContext } from './contracts/universal-workspace.contracts.js';

export enum AutonomyLevel {
  A0 = 'A0',
  A1 = 'A1',
  A2 = 'A2',
  A3 = 'A3',
  A4 = 'A4'
}

export interface WorkspaceFaceAction {
  actionId: string;
  actionType: 'initialize' | 'provision' | 'verify' | 'execute' | 'suspend' | 'resume' | 'list' | 'archive';
  domain: 'WORKSPACE';
  label: string;
  description: string;
  requiredAutonomy: AutonomyLevel;
  authorizationRequired: boolean;
  evidenceRequired: boolean;
}

export interface WorkspaceDomainView {
  domain: 'WORKSPACE';
  viewType: 'LIST' | 'DETAIL' | 'CREATE' | 'UPDATE';
  availableColumns: string[];
  filters: string[];
  sortOptions: string[];
}

export interface WorkspaceFace {
  capabilityId: string;
  actorId: string;
  tenantId: string;
  availableActions: WorkspaceFaceAction[];
  domainViews: WorkspaceDomainView[];
  accessibleWorkspaces: WorkspaceContext[];
}

export class UniversalWorkspaceFaceService {
  private workspaceService: UniversalWorkspaceService;
  private interactions: any[] = [];
  private static autonomyHierarchy: Record<AutonomyLevel, number> = {
    [AutonomyLevel.A0]: 0,
    [AutonomyLevel.A1]: 1,
    [AutonomyLevel.A2]: 2,
    [AutonomyLevel.A3]: 3,
    [AutonomyLevel.A4]: 4,
  };

  constructor() {
    this.workspaceService = new UniversalWorkspaceService();
  }

  private hasMinimumAutonomy(current: AutonomyLevel, required: AutonomyLevel): boolean {
    return UniversalWorkspaceFaceService.autonomyHierarchy[current] >= UniversalWorkspaceFaceService.autonomyHierarchy[required];
  }

  getFaceForWorkspace(actorId: string, tenantId: string, autonomyLevel: AutonomyLevel = AutonomyLevel.A2): WorkspaceFace {
    const availableActions = this.getAvailableActions(autonomyLevel).filter(action => 
      action.actionType === 'initialize' || action.actionType === 'list'
    );
    const domainViews = this.getDomainViews();
    const accessibleWorkspaces: WorkspaceContext[] = [];

    return {
      capabilityId: 'workspace-fabric',
      actorId,
      tenantId,
      availableActions,
      domainViews,
      accessibleWorkspaces
    };
  }

  async executeFaceAction(actionId: string, input: Record<string, any>): Promise<WorkspaceContext | { success: boolean }> {
    const result = await this.executeActionInternal(actionId, input);
    
    this.recordFaceInteraction({
      actorId: input.actorId,
      actionId,
      parameters: input,
      result
    });

    return result;
  }

  private async executeActionInternal(actionId: string, input: Record<string, any>): Promise<WorkspaceContext | { success: boolean } | { workspaces: WorkspaceContext[]; total: number }> {
    switch (actionId) {
      case 'workspace.initialize':
        return this.workspaceService.initializeWorkspaceContext(input);
      case 'workspace.provision':
        return this.workspaceService.provisionWorkspace(input.context);
      case 'workspace.verify':
        return this.workspaceService.verifyWorkspaceIsolation(input.context);
      case 'workspace.execute':
        return this.workspaceService.executeWorkspace(input.context);
      case 'workspace.suspend':
        return this.workspaceService.suspendWorkspace(input.context, input.suspendReason || 'User-initiated suspend');
      case 'workspace.resume':
        return this.workspaceService.resumeWorkspace(input.context);
      case 'workspace.archive':
        return this.workspaceService.archiveWorkspace(input.context, input.archiveReason || 'User-initiated archive');
      case 'workspace.list':
        return this.executeWorkspaceList(input);
      default:
        return { success: false };
    }
  }

  private async executeWorkspaceList(input: Record<string, any>): Promise<{ workspaces: WorkspaceContext[]; total: number }> {
    const { capabilityRegistry } = await import('@repo/core-kernel/registry/capability-command-registry');
    
    const { output } = await capabilityRegistry.invoke("identity", "getWorkspacesByTenant", {
      tenantId: input.tenantId,
      actorId: input.actorId,
      sessionId: input.sessionId,
      actorContext: input.actorContext
    });

    if (!output || !output.workspaces) {
      return { workspaces: [], total: 0 };
    }

    const workspaceContexts: WorkspaceContext[] = output.workspaces.map((ws: any) => ({
      workspaceId: ws.id,
      tenantId: input.tenantId,
      lifecycleState: "READY",
      isolationLevel: "TENANT_ISOLATED",
      createdAt: ws.createdAt,
      contextMetadata: {
        name: ws.name,
        productId: ws.productId,
        role: ws.role
      }
    }));

    const filters = input.filters || {};
    let filtered = workspaceContexts;

    if (filters.lifecycleState) {
      filtered = filtered.filter(ws => ws.lifecycleState === filters.lifecycleState);
    }
    if (filters.isolationLevel) {
      filtered = filtered.filter(ws => ws.isolationLevel === filters.isolationLevel);
    }
    if (filters.tenantId) {
      filtered = filtered.filter(ws => ws.tenantId === filters.tenantId);
    }

    return {
      workspaces: filtered,
      total: filtered.length
    };
  }

  validateFaceAction(actionId: string, actorId: string, tenantId: string, autonomyLevel: AutonomyLevel = AutonomyLevel.A3): boolean {
    const allowedActions = this.getAvailableActions(autonomyLevel);
    return allowedActions.some(action => action.actionId === actionId);
  }

  exposeFaceCapability(): { capabilityId: string; actions: WorkspaceFaceAction[] } {
    const allActions = this.getAllActions();
    return {
      capabilityId: 'workspace-fabric',
      actions: allActions.slice(0, 3)
    };
  }

  exposeFaceCapabilityForActor(actorId: string, tenantId: string, capability: string, requiredLevel: AutonomyLevel): { allowed: boolean; capability: string; requiredLevel: AutonomyLevel; currentLevel: AutonomyLevel; reason?: string } {
    const availableActions = this.getAvailableActions(requiredLevel);
    const capabilityExists = availableActions.some(action => action.actionId === capability);
    const hasMinimumLevel = this.hasMinimumAutonomy(requiredLevel, requiredLevel);
    const allowed = capabilityExists && hasMinimumLevel;

    return {
      allowed,
      capability,
      requiredLevel,
      currentLevel: requiredLevel,
      reason: allowed ? 'Capability allowed' : (capabilityExists ? 'Insufficient autonomy level' : 'Capability not available')
    };
  }

  getFaceCapabilities(actorId: string, tenantId: string, autonomyLevel: AutonomyLevel = AutonomyLevel.A0): { capabilities: string[]; autonomyLevel: AutonomyLevel } {
    const availableActions = this.getAvailableActions(autonomyLevel);
    const capabilities = availableActions.map(action => action.actionId);

    return {
      capabilities,
      autonomyLevel
    };
  }

  validateFaceActionWithDetails(actorId: string, tenantId: string, actionId: string, parameters: Record<string, any>, autonomyLevel: AutonomyLevel = AutonomyLevel.A0): { valid: boolean; actionId: string; reason?: string; evidenceRequired?: boolean } {
    const action = this.getAvailableActions(autonomyLevel).find(a => a.actionId === actionId);
    if (!action) {
      return {
        valid: false,
        actionId,
        reason: 'Action not available for this actor autonomy level',
        evidenceRequired: false
      };
    }

    return {
      valid: true,
      actionId,
      evidenceRequired: action.evidenceRequired
    };
  }

  recordFaceInteraction(interaction: { actorId: string; actionId: string; parameters: Record<string, any>; result: any }): { id: string; interactionId: string; recordedAt: string; actorId: string; action: string; result: any } {
    const record = {
      id: `interaction-${Date.now()}`,
      interactionId: `interaction-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      actorId: interaction.actorId,
      action: interaction.actionId,
      result: interaction.result
    };
    this.interactions.push(record);
    return record;
  }

  listFaceInteractions(actorId: string): { interactions: any[]; total: number } {
    const interactions = this.interactions.filter(i => i.actorId === actorId);
    return {
      interactions,
      total: interactions.length
    };
  }

  private getAvailableActions(autonomyLevel: AutonomyLevel): WorkspaceFaceAction[] {
    return this.getAllActions().filter(action => this.hasMinimumAutonomy(autonomyLevel, action.requiredAutonomy));
  }

  private getAllActions(): WorkspaceFaceAction[] {
    return [
      {
        actionId: 'workspace.initialize',
        actionType: 'initialize',
        domain: 'WORKSPACE',
        label: 'Initialize Workspace',
        description: 'Create and initialize a new workspace context',
        requiredAutonomy: AutonomyLevel.A2,
        authorizationRequired: true,
        evidenceRequired: true
      },
      {
        actionId: 'workspace.provision',
        actionType: 'provision',
        domain: 'WORKSPACE',
        label: 'Provision Workspace',
        description: 'Provision and prepare workspace execution environment',
        requiredAutonomy: AutonomyLevel.A2,
        authorizationRequired: true,
        evidenceRequired: true
      },
      {
        actionId: 'workspace.verify',
        actionType: 'verify',
        domain: 'WORKSPACE',
        label: 'Verify Isolation',
        description: 'Verify workspace isolation and security boundaries',
        requiredAutonomy: AutonomyLevel.A1,
        authorizationRequired: true,
        evidenceRequired: false
      },
      {
        actionId: 'workspace.execute',
        actionType: 'execute',
        domain: 'WORKSPACE',
        label: 'Execute Workspace',
        description: 'Execute Work within the provisioned workspace',
        requiredAutonomy: AutonomyLevel.A2,
        authorizationRequired: true,
        evidenceRequired: true
      },
      {
        actionId: 'workspace.suspend',
        actionType: 'suspend',
        domain: 'WORKSPACE',
        label: 'Suspend Workspace',
        description: 'Suspend execution within the workspace',
        requiredAutonomy: AutonomyLevel.A2,
        authorizationRequired: true,
        evidenceRequired: true
      },
      {
        actionId: 'workspace.resume',
        actionType: 'resume',
        domain: 'WORKSPACE',
        label: 'Resume Workspace',
        description: 'Resume suspended execution within the workspace',
        requiredAutonomy: AutonomyLevel.A2,
        authorizationRequired: true,
        evidenceRequired: true
      },
      {
        actionId: 'workspace.list',
        actionType: 'list',
        domain: 'WORKSPACE',
        label: 'List Workspaces',
        description: 'List all accessible workspaces for this tenant',
        requiredAutonomy: AutonomyLevel.A0,
        authorizationRequired: false,
        evidenceRequired: false
      },
      {
        actionId: 'workspace.archive',
        actionType: 'archive',
        domain: 'WORKSPACE',
        label: 'Archive Workspace',
        description: 'Archive and clean up workspace resources',
        requiredAutonomy: AutonomyLevel.A3,
        authorizationRequired: true,
        evidenceRequired: true
      }
    ];
  }

  private getDomainViews(): WorkspaceDomainView[] {
    return [
      {
        domain: 'WORKSPACE',
        viewType: 'LIST',
        availableColumns: ['workspaceId', 'tenantId', 'lifecycleState', 'isolationLevel', 'createdAt'],
        filters: ['lifecycleState', 'isolationLevel', 'tenantId'],
        sortOptions: ['createdAt', 'lifecycleState', 'isolationLevel']
      },
      {
        domain: 'WORKSPACE',
        viewType: 'DETAIL',
        availableColumns: ['workspaceId', 'tenantId', 'lifecycleState', 'isolationLevel', 'selectedProvider', 'contextMetadata', 'createdAt'],
        filters: [],
        sortOptions: []
      }
    ];
  }

  private checkAuthorization(actorId: string, tenantId: string, requirement: string): boolean {
    return true;
  }
}