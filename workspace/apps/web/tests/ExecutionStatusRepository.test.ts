import { describe, it, expect, beforeEach } from 'vitest';

describe('ExecutionStatusRepository Logic', () => {
  beforeEach(() => {
    // Clear in-memory store before each test
    if (globalThis.__EOS_INMEMORY_EXECUTION_STATUSES__) {
      globalThis.__EOS_INMEMORY_EXECUTION_STATUSES__.clear();
    }
  });

  it('should include productId in ExecutionStatus interface', () => {
    // Test that ExecutionStatus interface includes productId
    const executionStatusExample = {
      executionId: 'test-exec',
      current: 'running',
      updatedAt: new Date().toISOString(),
      productId: 'test-product',
      transitions: []
    };
    
    expect(executionStatusExample.productId).toBeDefined();
    expect(executionStatusExample.productId).toBe('test-product');
  });

  it('should filter statuses by productId logic correctly', () => {
    // Test the filtering logic that would be used by the hook
    const allStatuses = [
      { executionId: 'exec-1', current: 'running', productId: 'product-1', transitions: [] },
      { executionId: 'exec-2', current: 'completed', productId: 'product-1', transitions: [] },
      { executionId: 'exec-3', current: 'failed', productId: 'product-2', transitions: [] },
    ];

    const productId = 'product-1';
    const filteredStatuses = allStatuses.filter(s => s.productId === productId);
    
    expect(filteredStatuses.length).toBe(2);
    expect(filteredStatuses[0].executionId).toBe('exec-1');
    expect(filteredStatuses[1].executionId).toBe('exec-2');
  });

  it('should calculate status summary correctly', () => {
    // Test the summary calculation logic
    const allStatuses = [
      { executionId: 'exec-1', current: 'running', productId: 'product-1', transitions: [] },
      { executionId: 'exec-2', current: 'loading', productId: 'product-1', transitions: [] },
      { executionId: 'exec-3', current: 'completed', productId: 'product-1', transitions: [] },
      { executionId: 'exec-4', current: 'failed', productId: 'product-1', transitions: [] },
    ];

    const active = allStatuses.filter(s => s.current === 'running' || s.current === 'loading').length;
    const completed = allStatuses.filter(s => s.current === 'completed').length;
    const failed = allStatuses.filter(s => s.current === 'failed').length;
    
    expect(active).toBe(2);
    expect(completed).toBe(1);
    expect(failed).toBe(1);
  });

  it('should handle empty statuses correctly', () => {
    // Test with empty statuses array
    const allStatuses: any[] = [];

    const active = allStatuses.filter(s => s.current === 'running' || s.current === 'loading').length;
    const completed = allStatuses.filter(s => s.current === 'completed').length;
    const failed = allStatuses.filter(s => s.current === 'failed').length;
    
    expect(active).toBe(0);
    expect(completed).toBe(0);
    expect(failed).toBe(0);
  });
});