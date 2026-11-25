import { describe, it, expect } from 'vitest';
import { WorkCoreCapabilityAdapter } from './work-core-capability.adapter';
import { CapabilityCommandRegistry } from '../capability-command-registry/capability-command-registry.service';
import { WorkAuthorization } from '../work-authorization/work-authorization.service';
import { EvidenceEngine } from '../evidence-engine/evidence-engine.service';

describe('WorkCoreCapabilityAdapter Integration Tests', () => {
  const mockRegistry = new CapabilityCommandRegistry();
  const mockAuth = new WorkAuthorization();
  const mockEvidence = new EvidenceEngine();
  const adapter = new WorkCoreCapabilityAdapter(mockRegistry, mockAuth, mockEvidence);

  it('should find capability for work', async () => {
    const work = {
      id: 'test-work-001',
      intent: 'create-case',
      domain: 'legal',
      input: {}
    };

    const capability = await adapter.findCapabilityForWork(work);
    expect(capability).toBeDefined();
    expect(capability.intent).toBe('create-case');
  });

  it('should reject unregistered capability', async () => {
    const work = {
      id: 'test-work-002',
      intent: 'unknown-intent',
      domain: 'unknown',
      input: {}
    };

    await expect(adapter.findCapabilityForWork(work)).rejects.toThrow();
  });

  it('should execute work with authorization', async () => {
    const work = {
      id: 'test-work-003',
      intent: 'create-case',
      domain: 'legal',
      input: { caseData: {} }
    };

    const result = await adapter.executeWork(work, 'test-actor-001');
    expect(result).toBeDefined();
  });
});