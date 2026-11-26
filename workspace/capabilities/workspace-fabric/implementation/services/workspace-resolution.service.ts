// @ts-nocheck
import { getNow } from "@repo/core-kernel/time/time.provider.js";
import { 
  WorkspaceContext, 
  WorkspaceResolutionRequirement,
  WorkspaceProvider,
  WorkspaceProviderType,
  WorkspaceIsolationLevel,
  WorkspaceLifecycleState
} from "../contracts/universal-workspace.contracts.js";

interface ResolutionStage {
  stage: "ELIGIBILITY" | "AUTHORIZATION" | "ISOLATION_CHECK" | "AVAILABILITY" | "SELECTION";
  passed: boolean;
  providerId: string;
  reason?: string;
  timestamp: string;
}

class WorkspaceProviderRegistry {
  private providers: Map<WorkspaceProviderType, WorkspaceProvider[]> = new Map();
  private resolutionAudit: Map<string, ResolutionStage[]> = new Map();

  registerProvider(provider: WorkspaceProvider): void {
    const typeProviders = this.providers.get(provider.type) || [];
    typeProviders.push(provider);
    this.providers.set(provider.type, typeProviders);
  }

  getProvidersForType(type: WorkspaceProviderType): WorkspaceProvider[] {
    return this.providers.get(type) || [];
  }

  getAllProviders(): WorkspaceProvider[] {
    return Array.from(this.providers.values()).flat();
  }

  addResolutionStage(requirementId: string, stage: ResolutionStage): void {
    const audit = this.resolutionAudit.get(requirementId) || [];
    audit.push(stage);
    this.resolutionAudit.set(requirementId, audit);
  }
}

export class WorkspaceResolutionService {
  private registry: WorkspaceProviderRegistry;

  constructor() {
    this.registry = new WorkspaceProviderRegistry();
    this.registerDefaultProviders();
  }

  private registerDefaultProviders(): void {
    this.registry.registerProvider({
      id: "git-worktree-provider",
      type: "git-worktree",
      name: "Git Workspace Provider",
      description: "Creates isolated git worktree for read-only and sequential work",
      availabilityScore: 0.95,
      costScore: 1,
      authorityLevel: 3,
      canHandle: async (context: WorkspaceContext) => context.isolationLevel === "ISOLATED_WORKTREE" || context.isolationLevel === "READ_ONLY_REUSE",
      isAvailable: async () => true,
      execute: async (context: WorkspaceContext) => ({ success: true, runtimeId: `git-worktree-${context.workspaceId}` })
    });

    this.registry.registerProvider({
      id: "local-provider",
      type: "local",
      name: "Local Runtime Provider",
      description: "Uses local runtime for tenant-isolated business work",
      availabilityScore: 0.9,
      costScore: 2,
      authorityLevel: 6,
      canHandle: async (context: WorkspaceContext) => context.isolationLevel === "TENANT_ISOLATED",
      isAvailable: async () => true,
      execute: async (context: WorkspaceContext) => ({ success: true, runtimeId: `local-${context.tenantId}-${context.workspaceId}` })
    });

    this.registry.registerProvider({
      id: "container-provider",
      type: "container",
      name: "Container Runtime Provider",
      description: "Creates isolated container for complex execution",
      availabilityScore: 0.85,
      costScore: 5,
      authorityLevel: 8,
      canHandle: async (context: WorkspaceContext) => context.isolationLevel === "RUNTIME_ISOLATED",
      isAvailable: async () => true,
      execute: async (context: WorkspaceContext) => ({ success: true, runtimeId: `container-${context.workspaceId}` })
    });

    this.registry.registerProvider({
      id: "sandbox-provider",
      type: "sandbox",
      name: "Sandbox Provider",
      description: "Creates secure sandbox for untrusted execution",
      availabilityScore: 0.8,
      costScore: 7,
      authorityLevel: 9,
      canHandle: async (context: WorkspaceContext) => context.isolationLevel === "RUNTIME_ISOLATED",
      isAvailable: async () => true,
      execute: async (context: WorkspaceContext) => ({ success: true, runtimeId: `sandbox-${context.workspaceId}` })
    });

    this.registry.registerProvider({
      id: "external-provider",
      type: "external",
      name: "External Environment Provider",
      description: "Connects to external system environment",
      availabilityScore: 0.7,
      costScore: 10,
      authorityLevel: 10,
      canHandle: async (context: WorkspaceContext) => context.isolationLevel === "EXTERNAL_ENVIRONMENT",
      isAvailable: async () => true,
      execute: async (context: WorkspaceContext) => ({ success: true, runtimeId: `external-${context.workspaceId}` })
    });
  }

  async resolveProvider(requirement: WorkspaceResolutionRequirement): Promise<WorkspaceProvider | null> {
    const requirementId = `req-${requirement.workspaceId}`;
    const priorityOrder = requirement.providerPriority || this.getDefaultProviderPriority(requirement.isolationRequirement);

    const allProviders = this.registry.getAllProviders();
    const candidateProviders: WorkspaceProvider[] = [];

    for (const provider of allProviders) {
      const canHandle = await provider.canHandle({
        workspaceId: requirement.workspaceId,
        tenantId: requirement.tenantId,
        workId: requirement.workId,
        actorId: requirement.actorId,
        lifecycleState: "REQUESTED",
        isolationLevel: requirement.isolationRequirement || "TENANT_ISOLATED",
        createdAt: getNow().toISOString(),
        contextMetadata: { workType: requirement.workType }
      });

      this.registry.addResolutionStage(requirementId, {
        stage: "ELIGIBILITY",
        passed: canHandle,
        providerId: provider.id,
        reason: canHandle ? "Provider can handle isolation requirement" : "Provider cannot handle isolation requirement",
        timestamp: getNow().toISOString()
      });

      if (canHandle) candidateProviders.push(provider);
    }

    const availableProviders: WorkspaceProvider[] = [];
    for (const provider of candidateProviders) {
      const isAvailable = await provider.isAvailable({
        workspaceId: requirement.workspaceId,
        tenantId: requirement.tenantId,
        workId: requirement.workId,
        actorId: requirement.actorId,
        lifecycleState: "REQUESTED",
        isolationLevel: requirement.isolationRequirement || "TENANT_ISOLATED",
        createdAt: getNow().toISOString(),
        contextMetadata: { workType: requirement.workType }
      });

      this.registry.addResolutionStage(requirementId, {
        stage: "AVAILABILITY",
        passed: isAvailable,
        providerId: provider.id,
        reason: isAvailable ? "Provider is available" : "Provider is not available",
        timestamp: getNow().toISOString()
      });

      if (isAvailable) availableProviders.push(provider);
    }

    for (const providerType of priorityOrder) {
      const matchingProviders = availableProviders
        .filter(p => p.type === providerType)
        .sort((a, b) => a.costScore - b.costScore);

      if (matchingProviders.length > 0) {
        const selected = matchingProviders[0];
        this.registry.addResolutionStage(requirementId, {
          stage: "SELECTION",
          passed: true,
          providerId: selected.id,
          reason: "Selected as highest priority available provider",
          timestamp: getNow().toISOString()
        });
        return selected;
      }
    }

    const sortedByCost = [...availableProviders].sort((a, b) => a.costScore - b.costScore);
    return sortedByCost[0] || null;
  }

  private getDefaultProviderPriority(isolationLevel?: WorkspaceIsolationLevel): Array<WorkspaceProviderType> {
    switch (isolationLevel) {
      case "READ_ONLY_REUSE":
        return ["git-worktree", "local"];
      case "ISOLATED_WORKTREE":
        return ["git-worktree", "container"];
      case "TENANT_ISOLATED":
        return ["local", "container"];
      case "RUNTIME_ISOLATED":
        return ["container", "sandbox"];
      case "EXTERNAL_ENVIRONMENT":
        return ["external"];
      default:
        return ["local", "container", "sandbox", "git-worktree", "external"];
    }
  }
}