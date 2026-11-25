import { describe, it, expect, vi } from 'vitest';
import { WorkCoreCapabilityAdapter } from '../implementation/adapters/work-core-capability.adapter';

const mockCapabilityRegistry = {
  list: vi.fn().mockResolvedValue([{ id: 'cap-001', intent: 'create-case', domain: 'legal' }]),
  execute: vi.fn().mockResolvedValue({ success: true, workId: 'test-work-001' })
};

const mockWorkAuthorization = {
  authorize: vi.fn().mockResolvedValue({ authorized: true })
};

const mockEvidenceEngine = {
  recordExecution: vi.fn().mockResolvedValue(undefined)
};

const adapter = new WorkCoreCapabilityAdapter(
  mockCapabilityRegistry as any,
  mockWorkAuthorization as any,
  mockEvidenceEngine as any
);

describe('WorkCoreCapabilityAdapter Integration Tests', () => {
  it('should find capability for work', async () => {
    const work = {
      id: 'test-work-001',
      intent: 'create-case',
      domain: 'legal',
      input: {}
    };

    const capability = await adapter.findCapabilityForWork(work as any);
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

    mockCapabilityRegistry.list.mockResolvedValueOnce([]);
    await expect(adapter.findCapabilityForWork(work as any)).rejects.toThrow();
  });

  it('should execute work with authorization', async () => {
    const work = {
      id: 'test-work-003',
      intent: 'create-case',
      domain: 'legal',
      input: { caseData: {} }
    };

    const result = await adapter.executeWork(work as any, 'test-actor-001');
    expect(result).toBeDefined();
    expect(mockEvidenceEngine.recordExecution).toHaveBeenCalled();
  });
});