import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useExecutionStatus } from './useExecutionStatus';

// Mock fetch
global.fetch = vi.fn();

describe('useExecutionStatus', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('should initialize with loading state', () => {
    const { result } = renderHook(() => useExecutionStatus());
    
    expect(result.current.isLoading).toBe(true);
    expect(result.current.active).toBe(0);
    expect(result.current.completed).toBe(0);
    expect(result.current.failed).toBe(0);
    expect(result.current.statuses).toEqual([]);
  });

  it('should fetch statuses and calculate summary correctly', async () => {
    const mockStatuses = [
      { executionId: 'exec-1', current: 'running', updatedAt: new Date().toISOString(), transitions: [] },
      { executionId: 'exec-2', current: 'loading', updatedAt: new Date().toISOString(), transitions: [] },
      { executionId: 'exec-3', current: 'completed', updatedAt: new Date().toISOString(), transitions: [] },
      { executionId: 'exec-4', current: 'failed', updatedAt: new Date().toISOString(), transitions: [] },
    ];

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ statuses: mockStatuses })
    });

    const { result } = renderHook(() => useExecutionStatus());

    // Wait for fetch to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.active).toBe(2); // running + loading
    expect(result.current.completed).toBe(1);
    expect(result.current.failed).toBe(1);
    expect(result.current.statuses).toEqual(mockStatuses);
  });

  it('should filter statuses by productId when provided', async () => {
    const productId = 'test-product';
    const mockStatuses = [
      { executionId: 'exec-1', current: 'running', updatedAt: new Date().toISOString(), productId, transitions: [] },
      { executionId: 'exec-2', current: 'completed', updatedAt: new Date().toISOString(), productId: 'other-product', transitions: [] },
      { executionId: 'exec-3', current: 'failed', updatedAt: new Date().toISOString(), productId, transitions: [] },
    ];

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ statuses: mockStatuses })
    });

    const { result } = renderHook(() => useExecutionStatus({ productId }));

    // Wait for fetch to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    expect(result.current.active).toBe(1); // Only exec-1 has matching productId and is running
    expect(result.current.completed).toBe(0); // exec-2 has different productId
    expect(result.current.failed).toBe(1); // exec-3 has matching productId and is failed
    expect(result.current.statuses.length).toBe(2); // Only exec-1 and exec-3 match productId
  });

  it('should refetch when productId changes', async () => {
    const initialProductId = 'product-1';
    const newProductId = 'product-2';

    const mockStatuses1 = [
      { executionId: 'exec-1', current: 'running', updatedAt: new Date().toISOString(), productId: initialProductId, transitions: [] },
    ];

    const mockStatuses2 = [
      { executionId: 'exec-2', current: 'completed', updatedAt: new Date().toISOString(), productId: newProductId, transitions: [] },
    ];

    (global.fetch as any)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ statuses: mockStatuses1 }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ statuses: mockStatuses2 }) });

    const { result, rerender } = renderHook((props) => useExecutionStatus(props), {
      initialProps: { productId: initialProductId }
    });

    // Wait for first fetch
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    expect(result.current.active).toBe(1); // exec-1 is running

    // Rerender with new productId
    rerender({ productId: newProductId });

    // Wait for second fetch
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    expect(result.current.completed).toBe(1); // exec-2 is completed
    expect(result.current.statuses.length).toBe(1); // Only exec-2 matches new productId
  });
});