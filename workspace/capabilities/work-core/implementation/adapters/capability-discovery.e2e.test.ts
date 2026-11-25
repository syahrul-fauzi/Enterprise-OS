import { describe, it, expect } from 'vitest';
import { CapabilityDiscoveryAdapter } from './capability-discovery.adapter';
import { WorkCoreCapabilityAdapter } from './work-core-capability.adapter';

describe('Capability Discovery E2E Journey', () => {
  it('should complete full journey: Work Creation → Discovery → Authorization → Execution → Evidence', async () => {
    const mockCapabilityRegistry = {
      list: async () => [{
        id: 'e2e-test-cap-001',
        intent: 'create-legal-case',
        domain: 'legal',
        enabled: true,
        deprecated: false,
        requiredInputFields: ['caseNumber', 'parties']
      }],
      execute: async () => ({ success: true, caseId: 'case-001' })
    };

    const mockWorkAuthorization = {
      authorize: async () => ({ authorized: true })
    };

    const mockEvidenceEngine = {
      recordDiscovery: async () => {},
      recordExecution: async () => {}
    };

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
      id: 'e2e-work-001',
      intent: 'create-legal-case',
      domain: 'legal',
      input: { caseNumber: 'CASE-001', parties: ['Plaintiff A', 'Defendant B'] },
      version: 1
    };

    const discoveredCapabilities = await discoveryAdapter.discoverCapabilitiesForWork(work as any);
    expect(discoveredCapabilities).toHaveLength(1);
    expect(discoveredCapabilities[0].id).toBe('e2e-test-cap-001');

    const executionResult = await executionAdapter.executeWork(work as any, 'actor-001');
    expect(executionResult.success).toBe(true);
    expect(executionResult.caseId).toBe('case-001');
  });
});