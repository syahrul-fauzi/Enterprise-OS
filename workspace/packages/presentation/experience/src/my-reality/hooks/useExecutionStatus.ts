"use client";

import { useState, useEffect } from "react";

interface ExecutionStatusItem {
  executionId: string;
  current: "loading" | "running" | "completed" | "failed";
  updatedAt: string;
  transitions: Array<{
    status: string;
    timestamp: string;
    actor?: string;
  }>;
}

interface ExecutionStatusSummary {
  active: number;
  completed: number;
  failed: number;
  statuses: Array<ExecutionStatusItem>;
}

interface UseExecutionStatusOptions {
  productId?: string;
}

export function useExecutionStatus(options: UseExecutionStatusOptions = {}) {
  const { productId } = options;
  const [statusSummary, setStatusSummary] = useState<ExecutionStatusSummary>({
    active: 0,
    completed: 0,
    failed: 0,
    statuses: []
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchStatuses = async () => {
    try {
      const response = await fetch("/api/status/all");
      if (response.ok) {
        const data = await response.json();
        let statuses = data.statuses || [];
        
        // Filter statuses by productId if provided (FACE boundary enforcement)
        if (productId) {
          statuses = statuses.filter((s: any) => s.productId === productId);
        }
        
        const active = statuses.filter((s: ExecutionStatusItem) => s.current === "running" || s.current === "loading").length;
        const completed = statuses.filter((s: ExecutionStatusItem) => s.current === "completed").length;
        const failed = statuses.filter((s: ExecutionStatusItem) => s.current === "failed").length;
        
        setStatusSummary({
          active,
          completed,
          failed,
          statuses
        });
      }
    } catch (error) {
      console.error("[useExecutionStatus] Failed to fetch statuses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatuses();
    const interval = setInterval(fetchStatuses, 5000); // Poll setiap 5 detik
    return () => clearInterval(interval);
  }, [productId]);

  return {
    ...statusSummary,
    isLoading,
    refresh: fetchStatuses
  };
}