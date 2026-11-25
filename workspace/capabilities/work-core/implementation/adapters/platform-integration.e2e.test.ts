import { describe, it, expect } from 'vitest';
import { PlatformIntegrationAdapter } from './platform-integration.adapter';
import { CapabilityDiscoveryAdapter } from './capability-discovery.adapter';
import { WorkCoreCapabilityAdapter } from './work-core-capability.adapter';

describe('Platform Integration E2E Journey', () => {
  it('should complete full journey: Work Creation → Platform Readiness → Discovery → Authorization → Execution → Evidence', async () => {
    const mockSecurityService = {
      getConfigSummary: async () => ({
        strictMode: true,
        secretSource: 'environment',
        scopes: ['platform.read', 'platform.query', 'orchestration.dispatch']
      })
    };

    const mockObservabilityService = {
      ensureCanonicalDirsExist: async () => undefined
    };

    const mockCapabilityRegistry = {
      list: async () => [{
        id: 'platform-e2e-cap-001',
        intent: 'create-legal-case',
        domain: 'legal',
        enabled: true,
        deprecated: false
      }],
      execute: async () => ({ success: true })
    };

    const mockWorkAuthorization = {
      authorize: async () => ({ authorized: true })
    };

    const mockEvidenceEngine = {
      recordPlatformReadiness: async () => {},
      recordDiscovery: async () => {},
      recordExecution: async () => {}
    };

    const platformAdapter = new PlatformIntegrationAdapter(
      mockSecurityService as any,
      mockObservabilityService as any,
      mockEvidenceEngine as any
    );

    const discoveryAdapter = new CapabilityDiscoveryAdapter(
      mockCapabilityRegistry as any,
      mockEvidenceEngine as any
    );

    const executionAdapter = new WorkCoreCapabilityAdapter(
      mockCapabilityRegistry as any,
      mockWorkAuthorization as any,
      mockEvidenceEngine as any
    );

    const work = {
      id: 'platform-e2e-work-001',
      intent: 'create-legal-case',
      domain: 'legal',
      input: { caseNumber: 'CASE-002' },
      version: 1
    };

    const readinessResult = await platformAdapter.validatePlatformReadinessForWork(work as any);
    expect(readinessResult.overallReady).toBe(true);

    const discoveredCapabilities = await discoveryAdapter.discoverCapabilitiesForWork(work as any);
    expect(discoveredCapabilities).toHaveLength(1);

    const executionResult = await executionAdapter.executeWork(work as any, 'actor-002');
    expect(executionResult.success).toBe(true);
  });
});