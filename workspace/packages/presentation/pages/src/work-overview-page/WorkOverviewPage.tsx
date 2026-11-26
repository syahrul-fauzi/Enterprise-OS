"use client";

import React, { useState, useEffect } from 'react';
import { DashboardTemplate } from "@repo/presentation-templates";
import { WorkRealityLoading, Card, Button } from "@repo/presentation-ui-system";
import type { WorkRealityPerspective } from "@repo/presentation-entities";
// FACE-001 compliance: Pages only consume server-derived projections
// FACE-001 compliance: Pages only consume server-derived projections
// import type { WorkOverviewProjection } from "@repo/presentation-features";

type WorkOverviewProjection = {
  workItems: any[];
  stats: Array<{
    label: string;
    value: string | number;
  }>;
};

interface WorkOverviewPageCallbackProps {
  fetchWorkOverview: () => Promise<WorkOverviewProjection>;
  defaultPerspective?: WorkRealityPerspective;
  onCreateWork?: () => Promise<void>;
  onFilterChange?: (filters: any) => Promise<void>;
  initialWorkOverview?: undefined;
}

interface WorkOverviewPagePrefetchProps {
  initialWorkOverview: WorkOverviewProjection;
  defaultPerspective?: WorkRealityPerspective;
  onCreateWork?: () => Promise<void>;
  onFilterChange?: (filters: any) => Promise<void>;
  fetchWorkOverview?: undefined;
}

export type WorkOverviewPageProps =
  | WorkOverviewPageCallbackProps
  | WorkOverviewPagePrefetchProps;

function isCallbackProps(props: WorkOverviewPageProps): props is WorkOverviewPageCallbackProps {
  return typeof (props as WorkOverviewPageCallbackProps).fetchWorkOverview === "function";
}

/**
 * WorkOverviewPage — Thin page shell for work overview views.
 * TWO usage modes supported:
 *   1. CALLBACK MODE (legacy client-side fetch): pass `fetchWorkOverview`.
 *   2. PREFETCH MODE (server components, RECOMMENDED): pass `initialWorkOverview`
 *      already fetched server-side via RSC to avoid client round-trip.
 *
 * ALL business/UI logic lives in `template → experience → features → entities`.
 * This file only does: (1) data source resolve, (2) derivation, (3) composition.
 */
export function WorkOverviewPage(props: WorkOverviewPageProps) {
  const { defaultPerspective = 'operator', onCreateWork, onFilterChange } = props;

  const prefetchedOverview = ((): WorkOverviewProjection | null => {
    if (isCallbackProps(props)) return null;
    return props.initialWorkOverview as WorkOverviewProjection;
  })();

  const [clientOverview, setClientOverview] = useState<WorkOverviewProjection | null>(null);
  const [loading, setLoading] = useState<boolean>(isCallbackProps(props));

  useEffect(() => {
    if (!isCallbackProps(props)) return;
    let cancelled = false;
    const run = async () => {
      try {
        const overview = await props.fetchWorkOverview();
        if (cancelled) return;
        setClientOverview(overview);
      } catch (err) {
        console.error("[WorkOverviewPage] Fetch failed:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [props]);

  const overview: WorkOverviewProjection | null = isCallbackProps(props)
    ? clientOverview
    : prefetchedOverview;

  if (loading) {
    return <WorkRealityLoading />;
  }

  if (!overview) {
    return (
      <Card>
        <p>Failed to load work overview</p>
      </Card>
    );
  }

  return (
    <DashboardTemplate
      title="Work Overview"
      workItems={overview.workItems}
      stats={overview.stats}
      onCreateWork={onCreateWork}
    />
  );
}