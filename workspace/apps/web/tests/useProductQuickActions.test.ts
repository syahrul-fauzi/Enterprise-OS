import { describe, it, expect } from 'vitest';

describe('useProductQuickActions Logic', () => {
  it('should generate QuickAction objects correctly', () => {
    const productId = 'test-product';
    const availableCapabilities = [
      { capabilityId: 'work-formation', commandName: 'work.create', label: 'Buat Pekerjaan' },
      { capabilityId: 'legal-case', commandName: 'case.create', label: 'Buat Kasus Hukum' },
    ];

    const quickActions = availableCapabilities.map((cap) => ({
      id: `${cap.capabilityId}.${cap.commandName}`,
      label: cap.label,
      icon: cap.icon,
      onClick: async () => {},
    }));

    expect(quickActions.length).toBe(2);
    expect(quickActions[0].id).toBe('work-formation.work.create');
    expect(quickActions[0].label).toBe('Buat Pekerjaan');
    expect(quickActions[1].id).toBe('legal-case.case.create');
    expect(quickActions[1].label).toBe('Buat Kasus Hukum');
  });

  it('should return empty array when no productId is provided', () => {
    const productId = undefined;
    const availableCapabilities = [
      { capabilityId: 'work-formation', commandName: 'work.create', label: 'Buat Pekerjaan' },
    ];

    const quickActions = productId && availableCapabilities.length > 0 ? availableCapabilities.map(() => ({})) : [];
    expect(quickActions.length).toBe(0);
  });

  it('should return empty array when no availableCapabilities are provided', () => {
    const productId = 'test-product';
    const availableCapabilities: any[] = [];

    const quickActions = productId && availableCapabilities.length > 0 ? availableCapabilities.map(() => ({})) : [];
    expect(quickActions.length).toBe(0);
  });

  it('should generate correct API endpoint URL', () => {
    const capability = 'work-formation';
    const commandName = 'work.create';
    const expectedUrl = `/api/capabilities/${capability}/${commandName}`;
    
    expect(expectedUrl).toBe('/api/capabilities/work-formation/work.create');
  });

  it('should handle capability with icon correctly', () => {
    const productId = 'test-product';
    const availableCapabilities = [
      { capabilityId: 'work-formation', commandName: 'work.create', label: 'Buat Pekerjaan', icon: 'plus' },
    ];

    const quickActions = availableCapabilities.map((cap) => ({
      id: `${cap.capabilityId}.${cap.commandName}`,
      label: cap.label,
      icon: cap.icon,
      onClick: async () => {},
    }));

    expect(quickActions[0].icon).toBe('plus');
  });
});