"use client";

import React, { useState, useEffect } from 'react';
import { WorkspaceTemplate } from "@repo/presentation-templates";
import { WorkRealityLoading, Card, Button } from "@repo/presentation-ui-system";
// FACE-001 compliance: Pages only consume server-derived projections
// FACE-001 compliance: Pages only consume server-derived projections
// import type { ExecutionProjection } from "@repo/presentation-features";

type ExecutionProjection = {
  workItems: any[];
};

interface ExecutionMonitoringPageCallbackProps {
  workId: string;
  fetchExecutionStatus: (workId: string) => Promise<ExecutionProjection>;
  onRetryExecution?: (executionId: string) => Promise<void>;
  onCancelExecution?: (executionId: string) => Promise<void>;
  initialExecutionStatus?: undefined;
}

interface ExecutionMonitoringPagePrefetchProps {
  workId: string;
  initialExecutionStatus: ExecutionProjection;
  onRetryExecution?: (executionId: string) => Promise<void>;
  onCancelExecution?: (executionId: string) => Promise<void>;
  fetchExecutionStatus?: undefined;
}

export type ExecutionMonitoringPageProps =
  | ExecutionMonitoringPageCallbackProps
  | ExecutionMonitoringPagePrefetchProps;

function isCallbackProps(props: ExecutionMonitoringPageProps): props is ExecutionMonitoringPageCallbackProps {
  return typeof (props as ExecutionMonitoringPageCallbackProps).fetchExecutionStatus === "function";
}

/**
 * ExecutionMonitoringPage — Thin page shell for execution monitoring views.
 * TWO usage modes supported:
 *   1. CALLBACK MODE (legacy client-side fetch): pass `fetchExecutionStatus`.
 *   2. PREFETCH MODE (server components, RECOMMENDED): pass `initialExecutionStatus`
 *      already fetched server-side via RSC to avoid client round-trip.
 *
 * ALL business/UI logic lives in `template → experience → features → entities`.
 * This file only does: (1) data source resolve, (2) derivation, (3) composition.
 */
export function ExecutionMonitoringPage(props: ExecutionMonitoringPageProps) {
  const { workId, onRetryExecution, onCancelExecution } = props;

  const prefetchedStatus = ((): ExecutionProjection | null => {
    if (isCallbackProps(props)) return null;
    return props.initialExecutionStatus as ExecutionProjection;
  })();

  const [clientStatus, setClientStatus] = useState<ExecutionProjection | null>(null);
  const [loading, setLoading] = useState<boolean>(isCallbackProps(props));

  useEffect(() => {
    if (!isCallbackProps(props)) return;
    let cancelled = false;
    const run = async () => {
      try {
        const status = await props.fetchExecutionStatus(workId);
        if (cancelled) return;
        setClientStatus(status);
      } catch (err) {
        console.error("[ExecutionMonitoringPage] Fetch failed:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [props, workId]);

  const status: ExecutionProjection | null = isCallbackProps(props)
    ? clientStatus
    : prefetchedStatus;

  if (loading) {
    return <WorkRealityLoading />;
  }

  if (!status) {
    return (
      <Card>
        <p>Failed to load execution status</p>
      </Card>
    );
  }

  return (
    <WorkspaceTemplate
      workspaceName="Execution Monitoring"
      workItems={status.workItems}
    />
  );
}