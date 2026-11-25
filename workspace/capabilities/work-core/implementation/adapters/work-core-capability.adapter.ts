import { WorkDefinition } from '../contracts/work.contracts';

export class WorkCoreCapabilityAdapter {
  constructor(
    private readonly capabilityRegistry: any,
    private readonly workAuthorization: any,
    private readonly evidenceEngine: any
  ) {}

  async findCapabilityForWork(work: WorkDefinition) {
    const matches = await this.capabilityRegistry.list({ intent: work.intent, domain: work.domain });
    if (matches.length === 0) throw new Error(`No capability for intent: ${work.intent}`);
    return matches[0];
  }

  async executeWork(work: WorkDefinition, actorId: string) {
    const capability = await this.findCapabilityForWork(work);
    const auth = await this.workAuthorization.authorize({ actorId, workId: work.id, capabilityId: capability.id });
    if (!auth.authorized) throw new Error(`Authorization denied for work ${work.id}`);
    const result = await this.capabilityRegistry.execute(capability.id, work.input, { workId: work.id, actorId });
    await this.evidenceEngine.recordExecution({ workId: work.id, capabilityId: capability.id, actorId, result, timestamp: new Date().toISOString() });
    return result;
  }
}