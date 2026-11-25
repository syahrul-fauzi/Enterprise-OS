import { describe, it, expect, vi } from 'vitest';
import { PlatformIntegrationAdapter } from './platform-integration.adapter';

describe('PlatformIntegrationAdapter', () => {
  const mockSecurityService = {
    getConfigSummary: vi.fn().mockReturnValue({
      strictMode: false,
      secretSource: 'environment',
      scopes: ['platform.read', 'platform.query']
    })
  };

  const mockObservabilityService = {
    ensureCanonicalDirsExist: vi.fn().mockReturnValue(undefined)
  };

  const mockEvidenceEngine = {
    recordPlatformReadiness: vi.fn().mockResolvedValue(undefined)
  };

  const adapter = new PlatformIntegrationAdapter(
    mockSecurityService as any,
    mockObservabilityService as any,
    mockEvidenceEngine as any
  );

  it('should validate platform readiness for work', async () => {
    const work = {
      id: 'platform-work-001',
      intent: 'create-legal-case',
      domain: 'legal',
      input: {},
      version: 1
    };

    const result = await adapter.validatePlatformReadinessForWork(work as any);

    expect(result.workId).toBe('platform-work-001');
    expect(result.securityReady).toBe(true);
    expect(result.observabilityReady).toBe(true);
    expect(result.persistenceReady).toBe(true);
    expect(result.deploymentReady).toBe(true);
    expect(result.overallReady).toBe(true);
    expect(mockSecurityService.getConfigSummary).toHaveBeenCalled();
    expect(mockObservabilityService.ensureCanonicalDirsExist).toHaveBeenCalled();
    expect(mockEvidenceEngine.recordPlatformReadiness).toHaveBeenCalled();
  });

  it('should return not ready when security config is missing', async () => {
    mockSecurityService.getConfigSummary.mockReturnValueOnce({
      strictMode: false,
      secretSource: 'missing',
      scopes: []
    });

    const work = {
      id: 'platform-work-002',
      intent: 'test',
      domain: 'test',
      input: {},
      version: 1
    };

    const result = await adapter.validatePlatformReadinessForWork(work as any);

    expect(result.overallReady).toBe(false);
    expect(result.securityReady).toBe(false);
  });
});