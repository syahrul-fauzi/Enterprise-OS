import { describe, it, expect, vi } from 'vitest';
import { AgentOrchestrationAdapter } from './agent-orchestration.adapter';

describe('AgentOrchestrationAdapter', () => {
  const mockOrchestrationService = {
    listPlans: vi.fn().mockReturnValue([
      { id: 'plan-001', intent: 'create-legal-case', domain: 'legal' },
      { id: 'plan-002', intent: 'create-requirement', domain: 'requirement' }
    ]),
    dispatch: vi.fn().mockReturnValue({
      planId: 'plan-001',
      status: 'completed',
      output: { success: true }
    })
  };

  const mockEvidenceEngine = {
    recordOrchestrationDispatch: vi.fn().mockResolvedValue(undefined)
  };

  const adapter = new AgentOrchestrationAdapter(
    mockOrchestrationService as any,
    mockEvidenceEngine as any
  );

  it('should dispatch matching orchestration plan for work', async () => {
    const work = {
      id: 'agent-work-001',
      intent: 'create-legal-case',
      domain: 'legal',
      input: { caseNumber: 'CASE-003' },
      version: 1
    };

    const result = await adapter.dispatchOrchestrationForWork(work as any);

    expect(result.success).toBeUndefined();
    expect(result.planId).toBe('plan-001');
    expect(result.status).toBe('completed');
    expect(mockOrchestrationService.listPlans).toHaveBeenCalled();
    expect(mockOrchestrationService.dispatch).toHaveBeenCalledWith({
      planId: 'plan-001',
      input: { caseNumber: 'CASE-003' }
    });
    expect(mockEvidenceEngine.recordOrchestrationDispatch).toHaveBeenCalled();
  });

  it('should return no matching plan when no plan exists', async () => {
    mockOrchestrationService.listPlans.mockReturnValueOnce([
      { id: 'plan-002', intent: 'create-requirement', domain: 'requirement' }
    ]);

    const work = {
      id: 'agent-work-002',
      intent: 'test-intent',
      domain: 'test-domain',
      input: {},
      version: 1
    };

    const result = await adapter.dispatchOrchestrationForWork(work as any);

    expect(result.success).toBe(false);
    expect(result.reason).toBe('no_matching_orchestration_plan');
    expect(mockOrchestrationService.dispatch).not.toHaveBeenCalled();
    expect(mockEvidenceEngine.recordOrchestrationDispatch).toHaveBeenCalled();
  });
});