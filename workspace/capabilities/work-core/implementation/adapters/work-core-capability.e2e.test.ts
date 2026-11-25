import { describe, it, expect } from 'vitest';
import { WorkCoreCapabilityAdapter } from './work-core-capability.adapter';
import { CapabilityCommandRegistry } from '../capability-command-registry/capability-command-registry.service';
import { WorkAuthorization } from '../work-authorization/work-authorization.service';
import { EvidenceEngine } from '../evidence-engine/evidence-engine.service';
import { WorkRegistry } from '../work-registry/work-registry.service';

describe('WorkCoreCapabilityAdapter E2E Journey Test', () => {
  const registry = new CapabilityCommandRegistry();
  const auth = new WorkAuthorization();
  const evidence = new EvidenceEngine();
  const workRegistry = new WorkRegistry();
  const adapter = new WorkCoreCapabilityAdapter(registry, auth, evidence);

  it('should complete full end-to-end journey', async () => {
    const work = await workRegistry.create({
      intent: 'create-case',
      domain: 'legal',
      input: { caseNumber: 'CASE-001' }
    });

    const capability = await adapter.findCapabilityForWork(work);
    expect(capability).toBeDefined();
    expect(capability.intent).toBe('create-case');

    const result = await adapter.executeWork(work, 'test-actor-001');
    expect(result).toBeDefined();
    expect(result.workId).toBe(work.id);

    const evidenceRecord = await evidence.getByWorkId(work.id);
    expect(evidenceRecord).toBeDefined();
    expect(evidenceRecord.capabilityId).toBe(capability.id);
  });
});