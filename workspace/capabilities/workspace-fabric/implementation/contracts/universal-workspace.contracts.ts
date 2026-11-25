// @ts-nocheck
import type { WorkspaceId, TenantId, WorkId, ActorId } from "@repo/contracts-core";

export type WorkspaceLifecycleState = 
  | "REQUESTED"
  | "CONTEXT_RESOLVED"
  | "PROVISIONING"
  | "READY"
  | "EXECUTING"
  | "FINALIZING"
  | "VERIFICATION"
  | "ACCEPTED"
  | "RETAINED"
  | "ARCHIVED";

export type WorkspaceIsolationLevel = 
  | "READ_ONLY_REUSE"
  | "ISOLATED_WORKTREE"
  | "TENANT_ISOLATED"
  | "RUNTIME_ISOLATED"
  | "EXTERNAL_ENVIRONMENT";

export type ExecutionProvider = "DEFAULT" | "PAPERCLIP" | "RUFLO";

export interface WorkspaceContext {
  readonly workspaceId: WorkspaceId;
  readonly tenantId: TenantId;
  readonly workId?: WorkId;
  readonly actorId: ActorId;
  readonly lifecycleState: WorkspaceLifecycleState;
  readonly isolationLevel: WorkspaceIsolationLevel;
  readonly selectedProvider?: ExecutionProvider;
  readonly createdAt: string;
  readonly contextMetadata: Record<string, any>;
}

export interface WorkspacePolicyRule {
  readonly ruleId: string;
  readonly condition: (context: WorkspaceContext) => boolean;
  readonly action: (context: WorkspaceContext) => Promise<WorkspaceContext>;
  readonly reason: string;
}

export const WorkspaceIsolationPolicy = {
  getIsolationLevelForWorkType: (workType: string): WorkspaceIsolationLevel => {
    const isolationMap: Record<string, WorkspaceIsolationLevel> = {
      "read-only-research": "READ_ONLY_REUSE",
      "document-analysis": "ISOLATED_WORKTREE",
      "business-work": "TENANT_ISOLATED",
      "complex-execution": "RUNTIME_ISOLATED",
      "external-system": "EXTERNAL_ENVIRONMENT"
    };
    return isolationMap[workType] || "TENANT_ISOLATED";
  },

  getProviderForIsolationLevel: (isolationLevel: WorkspaceIsolationLevel): ExecutionProvider => {
    const providerMap: Record<WorkspaceIsolationLevel, ExecutionProvider> = {
      "READ_ONLY_REUSE": "DEFAULT",
      "ISOLATED_WORKTREE": "PAPERCLIP",
      "TENANT_ISOLATED": "PAPERCLIP",
      "RUNTIME_ISOLATED": "RUFLO",
      "EXTERNAL_ENVIRONMENT": "RUFLO"
    };
    return providerMap[isolationLevel];
  }
};

export const WorkspaceLifecycleTransitionRules = {
  validTransitions: new Map<WorkspaceLifecycleState, readonly WorkspaceLifecycleState[]>([
    ["REQUESTED", ["CONTEXT_RESOLVED"]],
    ["CONTEXT_RESOLVED", ["PROVISIONING"]],
    ["PROVISIONING", ["READY"]],
    ["READY", ["EXECUTING"]],
    ["EXECUTING", ["FINALIZING"]],
    ["FINALIZING", ["VERIFICATION"]],
    ["VERIFICATION", ["ACCEPTED", "RETAINED"]],
    ["ACCEPTED", ["ARCHIVED"]],
    ["RETAINED", ["ARCHIVED"]]
  ]),

  canTransition: (from: WorkspaceLifecycleState, to: WorkspaceLifecycleState): boolean => {
    const allowed = WorkspaceLifecycleTransitionRules.validTransitions.get(from);
    return allowed ? allowed.includes(to) : false;
  }
};