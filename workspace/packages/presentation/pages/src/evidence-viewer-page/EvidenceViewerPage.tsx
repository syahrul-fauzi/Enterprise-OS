"use client";

import React, { useState, useEffect } from 'react';
import { DetailTemplate } from "@repo/presentation-templates";
import { WorkRealityLoading, Card, Button } from "@repo/presentation-ui-system";
// FACE-001 compliance: Pages only consume server-derived projections
// FACE-001 compliance: Pages only consume server-derived projections
// import type { EvidenceProjection } from "@repo/presentation-features";

type EvidenceProjection = {
  id: string;
  name: string;
};

interface EvidenceViewerPageCallbackProps {
  workId: string;
  fetchEvidence: (workId: string) => Promise<EvidenceProjection[]>;
  onViewEvidence?: (evidenceId: string) => Promise<void>;
  onDownloadEvidence?: (evidenceId: string) => Promise<void>;
  initialEvidence?: undefined;
}

interface EvidenceViewerPagePrefetchProps {
  workId: string;
  initialEvidence: EvidenceProjection[];
  onViewEvidence?: (evidenceId: string) => Promise<void>;
  onDownloadEvidence?: (evidenceId: string) => Promise<void>;
  fetchEvidence?: undefined;
}

export type EvidenceViewerPageProps =
  | EvidenceViewerPageCallbackProps
  | EvidenceViewerPagePrefetchProps;

function isCallbackProps(props: EvidenceViewerPageProps): props is EvidenceViewerPageCallbackProps {
  return typeof (props as EvidenceViewerPageCallbackProps).fetchEvidence === "function";
}

/**
 * EvidenceViewerPage — Thin page shell for evidence viewer views.
 * TWO usage modes supported:
 *   1. CALLBACK MODE (legacy client-side fetch): pass `fetchEvidence`.
 *   2. PREFETCH MODE (server components, RECOMMENDED): pass `initialEvidence`
 *      already fetched server-side via RSC to avoid client round-trip.
 *
 * ALL business/UI logic lives in `template → experience → features → entities`.
 * This file only does: (1) data source resolve, (2) derivation, (3) composition.
 */
export function EvidenceViewerPage(props: EvidenceViewerPageProps) {
  const { workId, onViewEvidence, onDownloadEvidence } = props;

  const prefetchedEvidence = ((): EvidenceProjection[] | null => {
    if (isCallbackProps(props)) return null;
    return props.initialEvidence as EvidenceProjection[];
  })();

  const [clientEvidence, setClientEvidence] = useState<EvidenceProjection[] | null>(null);
  const [loading, setLoading] = useState<boolean>(isCallbackProps(props));

  useEffect(() => {
    if (!isCallbackProps(props)) return;
    let cancelled = false;
    const run = async () => {
      try {
        const evidence = await props.fetchEvidence(workId);
        if (cancelled) return;
        setClientEvidence(evidence);
      } catch (err) {
        console.error("[EvidenceViewerPage] Fetch failed:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [props, workId]);

  const evidence: EvidenceProjection[] | null = isCallbackProps(props)
    ? clientEvidence
    : prefetchedEvidence;

  if (loading) {
    return <WorkRealityLoading />;
  }

  if (!evidence) {
    return (
      <Card>
        <p>Failed to load evidence</p>
      </Card>
    );
  }

  return (
    <DetailTemplate
      title="Evidence Viewer"
      content={
        <div>
          {evidence.map((item) => (
            <Card key={item.id} className="mb-4">
              <p>{item.name}</p>
              <Button onClick={() => onViewEvidence?.(item.id)}>View</Button>
              <Button onClick={() => onDownloadEvidence?.(item.id)}>Download</Button>
            </Card>
          ))}
        </div>
      }
    />
  );
}