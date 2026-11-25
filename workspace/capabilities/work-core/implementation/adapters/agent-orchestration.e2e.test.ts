import { describe, it, expect } from 'vitest';
import { AgentOrchestrationAdapter } from './agent-orchestration.adapter';
import { PlatformIntegrationAdapter } from './platform-integration.adapter';
import { CapabilityDiscoveryAdapter } from './capability-discovery.adapter';
import { WorkCoreCapabilityAdapter } from './work-core-capability.adapter';

describe('Agent Orchestration E2E Journey', () => {
  it('should complete full journey: Work Creation → Platform Readiness → Discovery → Orchestration → Authorization → Execution → Evidence', async () => {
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
        id: 'agent-e2e-cap-001',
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

    const mockOrchestrationService = {
      listPlans: async () => [{
        id: 'agent-e2e-plan-001',
        intent: 'create-legal-case',
        domain: 'legal'
      }],
      dispatch: async () => ({
        planId: 'agent-e2e-plan-001',
        status: 'completed',
        output: { success: true }
      })
    };

    const mockEvidenceEngine = {
      recordPlatformReadiness: async () => {},
      recordDiscovery: async () => {},
      recordOrchestrationDispatch: async () => {},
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

    const orchestrationAdapter = new AgentOrchestrationAdapter(
      mockOrchestrationService as any,
      mockEvidenceEngine as any
    );

    const executionAdapter = new WorkCoreCapabilityAdapter(
      mockCapabilityRegistry as any,
      mockWorkAuthorization as any,
      mockEvidenceEngine as any
    );

    const work = {
      id: 'agent-e2e-work-001',
      intent: 'create-legal-case',
      domain: 'legal',
      input: { caseNumber: 'CASE-004' },
      version: 1
    };

    const readinessResult = await platformAdapter.validatePlatformReadinessForWork(work as any);
    expect(readinessResult.overallReady).toBe(true);

    const discoveredCapabilities = await discoveryAdapter.discoverCapabilitiesForWork(work as any);
    expect(discoveredCapabilities).toHaveLength(1);

    const orchestrationResult = await orchestrationAdapter.dispatchOrchestrationForWork(work as any);
    expect(orchestrationResult.status).toBe('completed');

    const executionResult = await executionAdapter.executeWork(work as any, 'actor-003');
    expect(executionResult.success).toBe(true);
  });
});