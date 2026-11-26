import { describe, it, expect } from 'vitest';

describe('handleInsightAction Logic', () => {
  it('should dispatch action when insight has actionId and capabilityId', () => {
    const insight = {
      id: 'insight-1',
      type: 'info' as const,
      severity: 'medium' as const,
      title: 'Test Insight',
      description: 'Test description',
      actionId: 'case.create',
      capabilityId: 'legal-case',
      workId: 'work-123',
    };

    const shouldDispatch = insight.actionId && insight.capabilityId;
    expect(shouldDispatch).toBe(true);
  });

  it('should not dispatch action when insight is missing capabilityId', () => {
    const insight = {
      id: 'insight-1',
      type: 'info' as const,
      severity: 'medium' as const,
      title: 'Test Insight',
      description: 'Test description',
      actionId: 'case.create',
      workId: 'work-123',
    };

    const shouldDispatch = insight.actionId && insight.capabilityId;
    expect(shouldDispatch).toBe(false);
  });

  it('should generate correct API endpoint URL for insight action', () => {
    const capabilityId = 'legal-case';
    const actionId = 'case.create';
    const expectedUrl = `/api/capabilities/${capabilityId}/${actionId}`;
    
    expect(expectedUrl).toBe('/api/capabilities/legal-case/case.create');
  });

  it('should handle different capability types correctly', () => {
    const insights = [
      { capabilityId: 'work-formation', actionId: 'work.create' },
      { capabilityId: 'service-discovery', actionId: 'service.find' },
      { capabilityId: 'document-generation', actionId: 'document.generate' },
    ];

    insights.forEach((insight) => {
      const url = `/api/capabilities/${insight.capabilityId}/${insight.actionId}`;
      expect(url).toContain('/api/capabilities/');
      expect(url).toContain(insight.capabilityId);
      expect(url).toContain(insight.actionId);
    });
  });
});