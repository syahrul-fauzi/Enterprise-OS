// @ts-nocheck
import { getNow } from "@repo/core-kernel/time/time.provider.js";
import { 
  WorkspaceContext, 
  WorkspaceLifecycleState, 
  WorkspaceIsolationPolicy,
  WorkspaceLifecycleTransitionRules,
  WorkspaceResolutionRequirement
} from "../contracts/universal-workspace.contracts.js";
import { RuntimeIsolationService } from "@repo/core-runtime/runtime-isolation.js";
import { ExecutionContext } from "@repo/core-runtime/execution-context.js";
import { ExecutionContinuityService } from "@repo/core-runtime/execution-continuity.js";
import { WorkspaceResolutionService } from "./workspace-resolution.service.js";

export class UniversalWorkspaceService {
  private runtimeIsolation: RuntimeIsolationService;
  private resolutionService: WorkspaceResolutionService;
  private executionContinuity: ExecutionContinuityService;

  constructor() {
    this.runtimeIsolation = new RuntimeIsolationService();
    this.resolutionService = new WorkspaceResolutionService();
    this.executionContinuity = new ExecutionContinuityService();
  }

  async initializeWorkspaceContext(input: {
    workspaceId: string;
    tenantId: string;
    workId?: string;
    actorId: string;
    workType: string;
  }): Promise<WorkspaceContext> {
    const isolationLevel = WorkspaceIsolationPolicy.getIsolationLevelForWorkType(input.workType);

    const requirement: WorkspaceResolutionRequirement = {
      workspaceId: input.workspaceId,
      tenantId: input.tenantId,
      workId: input.workId,
      actorId: input.actorId,
      workType: input.workType,
      isolationRequirement: isolationLevel
    };

    const selectedProvider = await this.resolutionService.resolveProvider(requirement);

    const context: WorkspaceContext = {
      workspaceId: input.workspaceId,
      tenantId: input.tenantId,
      workId: input.workId,
      actorId: input.actorId,
      lifecycleState: "REQUESTED",
      isolationLevel,
      selectedProvider: selectedProvider?.id,
      createdAt: getNow().toISOString(),
      contextMetadata: {
        workType: input.workType,
        initializedBy: input.actorId,
        selectedProviderType: selectedProvider?.type
      }
    };

    return this.transitionLifecycle(context, "CONTEXT_RESOLVED");
  }

  async provisionWorkspace(context: WorkspaceContext): Promise<WorkspaceContext> {
    if (!WorkspaceLifecycleTransitionRules.canTransition(context.lifecycleState, "PROVISIONING")) {
      throw new Error(`Invalid transition from ${context.lifecycleState} to PROVISIONING`);
    }

    const updatedContext = this.transitionLifecycle(context, "PROVISIONING");
    
    const requirement: WorkspaceResolutionRequirement = {
      workspaceId: updatedContext.workspaceId,
      tenantId: updatedContext.tenantId,
      workId: updatedContext.workId,
      actorId: updatedContext.actorId,
      workType: updatedContext.contextMetadata.workType,
      isolationRequirement: updatedContext.isolationLevel
    };

    const selectedProvider = await this.resolutionService.resolveProvider(requirement);
    
    if (!selectedProvider) {
      throw new Error(`No provider available for workspace ${updatedContext.workspaceId}`);
    }

    const executionResult = await selectedProvider.execute(updatedContext);
    
    const contextWithRuntime: WorkspaceContext = {
      ...updatedContext,
      contextMetadata: {
        ...updatedContext.contextMetadata,
        runtimeId: executionResult.runtimeId,
        isolationHash: `isolation-${updatedContext.tenantId}-${updatedContext.isolationLevel}-${Date.now()}`,
        provisionedBy: selectedProvider.id,
        provisionedAt: getNow().toISOString()
      }
    };

    return this.transitionLifecycle(contextWithRuntime, "READY");
  }

  private transitionLifecycle(context: WorkspaceContext, newState: WorkspaceLifecycleState): WorkspaceContext {
    if (!WorkspaceLifecycleTransitionRules.canTransition(context.lifecycleState, newState)) {
      throw new Error(`Invalid transition from ${context.lifecycleState} to ${newState}`);
    }

    const updatedContext: WorkspaceContext = {
      ...context,
      lifecycleState: newState,
      contextMetadata: {
        ...context.contextMetadata,
        lifecycleTransition: {
          from: context.lifecycleState,
          to: newState,
          timestamp: getNow().toISOString()
        }
      }
    };

    return updatedContext;
  }

  async verifyWorkspaceIsolation(context: WorkspaceContext): Promise<{ valid: boolean; checks: string[] }> {
    const runtimeId = context.contextMetadata.runtimeId;
    
    if (!runtimeId) {
      return { valid: false, checks: ["No runtimeId found in workspace context"] };
    }

    const execContext = new ExecutionContext({
      actorId: context.actorId,
      tenantId: context.tenantId,
      workItemId: context.workId
    });

    return this.runtimeIsolation.verifyIsolation(execContext, runtimeId);
  }

  async executeWorkspace(context: WorkspaceContext): Promise<WorkspaceContext> {
    if (!WorkspaceLifecycleTransitionRules.canTransition(context.lifecycleState, "EXECUTING")) {
      throw new Error(`Invalid transition from ${context.lifecycleState} to EXECUTING`);
    }
    const execContext = new ExecutionContext({
      actorId: context.actorId,
      tenantId: context.tenantId,
      workItemId: context.workId
    });
    const executionSession = await this.executionContinuity.createExecutionSession(execContext, context.workId);
    const executingContext = this.transitionLifecycle(context, "EXECUTING");
    return {
      ...executingContext,
      contextMetadata: {
        ...executingContext.contextMetadata,
        executionSessionId: executionSession.sessionId,
        executionHash: executionSession.executionHash,
        executionStartedAt: getNow().toISOString()
      }
    };
  }

  async suspendWorkspace(context: WorkspaceContext, suspendReason: string): Promise<WorkspaceContext> {
    if (!WorkspaceLifecycleTransitionRules.canTransition(context.lifecycleState, "SUSPENDED")) {
      throw new Error(`Invalid transition from ${context.lifecycleState} to SUSPENDED`);
    }
    const execContext = new ExecutionContext({
      actorId: context.actorId,
      tenantId: context.tenantId,
      workItemId: context.workId
    });
    const sessionId = context.contextMetadata?.executionSessionId;
    if (!sessionId) {
      throw new Error("No execution session found in workspace context");
    }
    await this.executionContinuity.suspendExecutionSession(execContext, sessionId, suspendReason);
    const suspendedContext = this.transitionLifecycle(context, "SUSPENDED");
    return {
      ...suspendedContext,
      contextMetadata: {
        ...suspendedContext.contextMetadata,
        suspendedAt: getNow().toISOString(),
        suspendReason: suspendReason
      }
    };
  }

  async resumeWorkspace(context: WorkspaceContext): Promise<WorkspaceContext> {
    if (!WorkspaceLifecycleTransitionRules.canTransition(context.lifecycleState, "EXECUTING")) {
      throw new Error(`Invalid transition from ${context.lifecycleState} to EXECUTING`);
    }
    const execContext = new ExecutionContext({
      actorId: context.actorId,
      tenantId: context.tenantId,
      workItemId: context.workId
    });
    const sessionId = context.contextMetadata?.executionSessionId;
    if (!sessionId) {
      throw new Error("No execution session found in workspace context");
    }
    const resumedSession = await this.executionContinuity.resumeExecutionSession(execContext, sessionId);
    const resumedContext = this.transitionLifecycle(context, "EXECUTING");
    return {
      ...resumedContext,
      contextMetadata: {
        ...resumedContext.contextMetadata,
        resumedAt: getNow().toISOString(),
        resumeExecutionHash: resumedSession.executionHash
      }
    };
  }

  async archiveWorkspace(context: WorkspaceContext, archiveReason: string): Promise<WorkspaceContext> {
    if (!WorkspaceLifecycleTransitionRules.canTransition(context.lifecycleState, "ARCHIVED")) {
      throw new Error(`Invalid transition from ${context.lifecycleState} to ARCHIVED`);
    }
    const execContext = new ExecutionContext({
      actorId: context.actorId,
      tenantId: context.tenantId,
      workItemId: context.workId
    });
    const runtimeId = context.contextMetadata?.runtimeId;
    if (runtimeId) {
      await this.runtimeIsolation.terminateIsolation(execContext, runtimeId);
    }
    const archivedContext = this.transitionLifecycle(context, "ARCHIVED");
    return {
      ...archivedContext,
      contextMetadata: {
        ...archivedContext.contextMetadata,
        archivedAt: getNow().toISOString(),
        archiveReason: archiveReason
      }
    };
  }
}