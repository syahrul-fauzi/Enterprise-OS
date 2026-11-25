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
  recordExecution: vi.fn().mockResolvedValue(undefined),
  getByWorkId: vi.fn().mockResolvedValue({ capabilityId: 'cap-001' })
};

const mockWorkRegistry = {
  create: vi.fn().mockResolvedValue({ id: 'test-work-001', intent: 'create-case', domain: 'legal', input: { caseNumber: 'CASE-001' } })
};

const adapter = new WorkCoreCapabilityAdapter(
  mockCapabilityRegistry as any,
  mockWorkAuthorization as any,
  mockEvidenceEngine as any
);

describe('WorkCoreCapabilityAdapter E2E Journey Test', () => {
  it('should complete full end-to-end journey', async () => {
    const work = await mockWorkRegistry.create({
      intent: 'create-case',
      domain: 'legal',
      input: { caseNumber: 'CASE-001' }
    });

    const capability = await adapter.findCapabilityForWork(work as any);
    expect(capability).toBeDefined();
    expect(capability.intent).toBe('create-case');

    const result = await adapter.executeWork(work as any, 'test-actor-001');
    expect(result).toBeDefined();
    expect(result.workId).toBe(work.id);

    const evidenceRecord = await mockEvidenceEngine.getByWorkId(work.id);
    expect(evidenceRecord).toBeDefined();
    expect(evidenceRecord.capabilityId).toBe(capability.id);
  });
});