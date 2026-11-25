// @ts-nocheck
export class IntentRepositoryInMemory {
  private intents: Map<string, any> = new Map();

  readonly entityName = "Intent" as const;
  readonly kind = "repository" as const;

  async byId(id: string, context?: { tenantId: string; workspaceId?: string; workId?: string; }): Promise<any | undefined> {
    const intent = this.intents.get(id);
    if (!intent) return undefined;
    
    if (context?.tenantId && context?.workspaceId) {
      if (intent.tenantId !== context.tenantId || intent.workspaceId !== context.workspaceId) {
        return undefined;
      }
    }
    
    return intent;
  }

  async create(intent: any): Promise<any> {
    this.intents.set(intent.id, intent);
    return intent;
  }

  async update(id: string, updates: any): Promise<any> {
    const existing = this.intents.get(id);
    if (!existing) throw new Error(`Intent ${id} not found`);
    
    const updated = { ...existing, ...updates };
    this.intents.set(id, updated);
    return updated;
  }

  async list(context?: { tenantId: string; workspaceId?: string; workId?: string; }): Promise<any[]> {
    let results = Array.from(this.intents.values());
    
    if (context?.tenantId && context?.workspaceId) {
      results = results.filter(intent => 
        intent.tenantId === context.tenantId && intent.workspaceId === context.workspaceId
      );
    }
    
    return results;
  }
}

export function newIntentId(): string {
  return `intent-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}