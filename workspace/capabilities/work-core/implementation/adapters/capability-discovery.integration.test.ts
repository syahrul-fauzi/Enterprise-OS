import { describe, it, expect, vi } from 'vitest';
import { CapabilityDiscoveryAdapter } from './capability-discovery.adapter';

describe('CapabilityDiscoveryAdapter', () => {
  const mockCapabilityRegistry = {
    list: vi.fn().mockResolvedValue([
      {
        id: 'test-cap-001',
        intent: 'create-case',
        domain: 'legal',
        enabled: true,
        deprecated: false,
        requiredInputFields: ['title', 'description']
      },
      {
        id: 'test-cap-002',
        intent: 'create-case',
        domain: 'legal',
        enabled: true,
        deprecated: false,
        requiredInputFields: ['title']
      },
      {
        id: 'test-cap-003',
        intent: 'create-case',
        domain: 'legal',
        enabled: false,
        deprecated: false
      },
      {
        id: 'test-cap-004',
        intent: 'create-case',
        domain: 'legal',
        enabled: true,
        deprecated: true
      }
    ])
  };

  const mockEvidenceEngine = {
    recordDiscovery: vi.fn().mockResolvedValue(undefined)
  };

  const adapter = new CapabilityDiscoveryAdapter(
    mockCapabilityRegistry as any,
    mockEvidenceEngine as any
  );

  it('should discover and rank compatible capabilities for work', async () => {
    const work = {
      id: 'work-001',
      intent: 'create-case',
      domain: 'legal',
      input: { title: 'Test Case', description: 'Test Description' },
      version: 1
    };

    const result = await adapter.discoverCapabilitiesForWork(work as any);

    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('test-cap-001');
    expect(result[1].id).toBe('test-cap-002');
    expect(mockCapabilityRegistry.list).toHaveBeenCalledWith({
      intent: 'create-case',
      domain: 'legal',
      context: undefined
    });
    expect(mockEvidenceEngine.recordDiscovery).toHaveBeenCalled();
  });

  it('should exclude disabled and deprecated capabilities from results', async () => {
    const work = {
      id: 'work-002',
      intent: 'create-case',
      domain: 'legal',
      input: { title: 'Test' },
      version: 1
    };

    const result = await adapter.discoverCapabilitiesForWork(work as any);

    expect(result).toHaveLength(2);
    expect(result.every(c => c.enabled && !c.deprecated)).toBe(true);
  });

  it('should return empty array when no compatible capabilities exist', async () => {
    mockCapabilityRegistry.list.mockResolvedValueOnce([]);

    const work = {
      id: 'work-003',
      intent: 'unknown-intent',
      domain: 'unknown-domain',
      input: {},
      version: 1
    };

    const result = await adapter.discoverCapabilitiesForWork(work as any);

    expect(result).toHaveLength(0);
    expect(mockEvidenceEngine.recordDiscovery).toHaveBeenCalled();
  });
});