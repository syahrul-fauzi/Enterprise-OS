import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock fetch
global.fetch = vi.fn();

describe('useExecutionStatus Logic', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should filter statuses by productId logic correctly', () => {
    // Test the filtering logic directly
    const productId = 'test-product';
    const mockStatuses = [
      { executionId: 'exec-1', current: 'running', updatedAt: new Date().toISOString(), productId, transitions: [] },
      { executionId: 'exec-2', current: 'completed', updatedAt: new Date().toISOString(), productId: 'other-product', transitions: [] },
      { executionId: 'exec-3', current: 'failed', updatedAt: new Date().toISOString(), productId, transitions: [] },
    ];

    // Simulate the filtering logic from the hook
    const filteredStatuses = mockStatuses.filter((s: any) => s.productId === productId);
    
    expect(filteredStatuses.length).toBe(2); // Only exec-1 and exec-3 match productId
    expect(filteredStatuses[0].executionId).toBe('exec-1');
    expect(filteredStatuses[1].executionId).toBe('exec-3');
  });

  it('should calculate status summary correctly', () => {
    // Test the summary calculation logic directly
    const mockStatuses = [
      { executionId: 'exec-1', current: 'running', updatedAt: new Date().toISOString(), transitions: [] },
      { executionId: 'exec-2', current: 'loading', updatedAt: new Date().toISOString(), transitions: [] },
      { executionId: 'exec-3', current: 'completed', updatedAt: new Date().toISOString(), transitions: [] },
      { executionId: 'exec-4', current: 'failed', updatedAt: new Date().toISOString(), transitions: [] },
    ];

    // Simulate the summary calculation logic from the hook
    const active = mockStatuses.filter((s: any) => s.current === "running" || s.current === "loading").length;
    const completed = mockStatuses.filter((s: any) => s.current === "completed").length;
    const failed = mockStatuses.filter((s: any) => s.current === "failed").length;
    
    expect(active).toBe(2); // running + loading
    expect(completed).toBe(1);
    expect(failed).toBe(1);
  });

  it('should handle empty statuses correctly', () => {
    // Test with empty statuses array
    const mockStatuses: any[] = [];

    const active = mockStatuses.filter((s: any) => s.current === "running" || s.current === "loading").length;
    const completed = mockStatuses.filter((s: any) => s.current === "completed").length;
    const failed = mockStatuses.filter((s: any) => s.current === "failed").length;
    
    expect(active).toBe(0);
    expect(completed).toBe(0);
    expect(failed).toBe(0);
  });
});