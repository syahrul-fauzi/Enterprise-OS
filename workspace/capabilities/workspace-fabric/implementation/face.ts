import { UniversalWorkspaceService } from './services/universal-workspace.service.js';
import { WorkspaceContext } from './contracts/universal-workspace.contracts.js';

export enum AutonomyLevel {
  A0 = 'A0',
  A1 = 'A1',
  A2 = 'A2',
  A3 = 'A3',
  A4 = 'A4',
}

export interface WorkspaceFaceAction {
  actionId: string;
  actionType: 'initialize' | 'provision' | 'verify' | 'list' | 'archive';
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
  actorId: string;
  tenantId: string;
  availableActions: WorkspaceFaceAction[];
  domainViews: WorkspaceDomainView[];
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

  getFaceForWorkspace(actorId: string, tenantId: string, autonomyLevel: AutonomyLevel = AutonomyLevel.A0): WorkspaceFace {
    const availableActions = this.getAvailableActions(autonomyLevel);
    const domainViews = this.getDomainViews();

    return {
      actorId,
      tenantId,
      availableActions,
      domainViews,
    };
  }

  private getAvailableActions(autonomyLevel: AutonomyLevel): WorkspaceFaceAction[] {
    const allActions = this.getAllActions();
    return allActions.filter(action => this.hasMinimumAutonomy(autonomyLevel, action.requiredAutonomy));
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
        evidenceRequired: true,
      },
      {
        actionId: 'workspace.provision',
        actionType: 'provision',
        domain: 'WORKSPACE',
        label: 'Provision Workspace',
        description: 'Provision and prepare workspace execution environment',
        requiredAutonomy: AutonomyLevel.A2,
        authorizationRequired: true,
        evidenceRequired: true,
      },
      {
        actionId: 'workspace.verify',
        actionType: 'verify',
        domain: 'WORKSPACE',
        label: 'Verify Isolation',
        description: 'Verify workspace isolation and security boundaries',
        requiredAutonomy: AutonomyLevel.A1,
        authorizationRequired: true,
        evidenceRequired: true,
      },
      {
        actionId: 'workspace.list',
        actionType: 'list',
        domain: 'WORKSPACE',
        label: 'List Workspaces',
        description: 'List all accessible workspaces for this tenant',
        requiredAutonomy: AutonomyLevel.A0,
        authorizationRequired: false,
        evidenceRequired: false,
      },
      {
        actionId: 'workspace.archive',
        actionType: 'archive',
        domain: 'WORKSPACE',
        label: 'Archive Workspace',
        description: 'Archive and clean up workspace resources',
        requiredAutonomy: AutonomyLevel.A3,
        authorizationRequired: true,
        evidenceRequired: true,
      },
    ];
  }

  private getDomainViews(): WorkspaceDomainView[] {
    return [
      {
        domain: 'WORKSPACE',
        viewType: 'LIST',
        availableColumns: ['workspaceId', 'tenantId', 'lifecycleState', 'isolationLevel', 'createdAt'],
        filters: ['lifecycleState', 'isolationLevel'],
        sortOptions: ['createdAt', 'lifecycleState'],
      },
      {
        domain: 'WORKSPACE',
        viewType: 'DETAIL',
        availableColumns: ['workspaceId', 'tenantId', 'lifecycleState', 'isolationLevel', 'selectedProvider', 'createdAt', 'contextMetadata'],
        filters: [],
        sortOptions: [],
      },
    ];
  }

  executeFaceAction(actionId: string, input: Record<string, any>): WorkspaceContext | { success: boolean } {
    const result = this.executeActionInternal(actionId, input);
    this.recordFaceInteraction({
      actorId: input.actorId || 'unknown',
      actionId,
      parameters: input,
      result,
    });
    return result;
  }

  private executeActionInternal(actionId: string, input: Record<string, any>): WorkspaceContext | { success: boolean } {
    switch (actionId) {
      case 'workspace.initialize':
        return this.workspaceService.initializeWorkspaceContext(input);
      case 'workspace.provision':
        return this.workspaceService.provisionWorkspace(input.context);
      case 'workspace.verify':
        return this.workspaceService.verifyWorkspaceIsolation(input.context);
      default:
        return { success: false };
    }
  }

  validateFaceAction(actionId: string, actorId: string, tenantId: string, autonomyLevel: AutonomyLevel = AutonomyLevel.A0): boolean {
    const allowedActions = this.getAvailableActions(autonomyLevel);
    return allowedActions.some(action => action.actionId === actionId);
  }

  exposeFaceCapability(): { capabilityId: string; actions: WorkspaceFaceAction[] } {
    const allActions = this.getAllActions();
    return {
      capabilityId: 'workspace-fabric',
      actions: allActions.slice(0, 3),
    };
  }

  async exposeFaceCapabilityForActor(
    actorId: string,
    tenantId: string,
    capability: string,
    requiredLevel: AutonomyLevel
  ): Promise<{ allowed: boolean; capability: string; requiredLevel: AutonomyLevel; currentLevel: AutonomyLevel; reason?: string }> {
    const currentLevel = AutonomyLevel.A0;
    const availableActions = this.getAvailableActions(currentLevel);
    const capabilityExists = availableActions.some(action => action.actionId === capability);
    const hasMinimumLevel = this.hasMinimumAutonomy(currentLevel, requiredLevel);
    const allowed = capabilityExists && hasMinimumLevel;

    return {
      allowed,
      capability,
      requiredLevel,
      currentLevel,
      reason: allowed ? 'Capability allowed' : (capabilityExists ? 'Insufficient autonomy level' : 'Capability not available'),
    };
  }

  async getFaceCapabilities(actorId: string, tenantId: string, autonomyLevel: AutonomyLevel = AutonomyLevel.A0): Promise<{ capabilities: string[]; autonomyLevel: AutonomyLevel }> {
    const availableActions = this.getAvailableActions(autonomyLevel);
    const capabilities = availableActions.map(action => action.actionId);

    return {
      capabilities,
      autonomyLevel,
    };
  }

  async validateFaceActionWithDetails(
    actorId: string,
    tenantId: string,
    actionId: string,
    parameters: Record<string, any>,
    autonomyLevel: AutonomyLevel = AutonomyLevel.A0
  ): Promise<{ valid: boolean; actionId: string; reason?: string; evidenceRequired?: boolean }> {
    const action = this.getAvailableActions(autonomyLevel).find(a => a.actionId === actionId);
    if (!action) {
      return {
        valid: false,
        actionId,
        reason: 'Action not available for this actor autonomy level',
        evidenceRequired: false,
      };
    }

    return {
      valid: true,
      actionId,
      evidenceRequired: action.evidenceRequired,
    };
  }

  async recordFaceInteraction(interaction: { actorId: string; actionId: string; parameters: Record<string, any>; result: any }): Promise<{ id: string; interactionId: string; recordedAt: string; actorId: string; action: string; result: any }> {
    const record = {
      id: `interaction-${Date.now()}`,
      interactionId: `interaction-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      actorId: interaction.actorId,
      action: interaction.actionId,
      result: interaction.result,
    };
    this.interactions.push(record);
    return record;
  }

  async listFaceInteractions(actorId: string): Promise<{ interactions: any[]; total: number }> {
    const interactions = this.interactions.filter(i => i.actorId === actorId);
    return {
      interactions,
      total: interactions.length,
    };
  }
}