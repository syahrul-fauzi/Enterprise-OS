"use client";

import React, { useCallback } from "react";
import { Loader2, FileText } from "lucide-react";
import type { MyRealityModel } from "./contracts/my-reality.contracts";
import { Card, Button } from "@repo/presentation-ui-system";

import { MyRealityLayout } from "./components/MyRealityLayout";
import { MyRealityHeader } from "./components/MyRealityHeader";
import { WorkSection } from "./components/WorkSection";
import { useMyRealityController } from "./MyRealityController";
import { useExecutionStatus } from "./hooks/useExecutionStatus";
import { useActivityFeed } from "./hooks/useActivityFeed";
import { useInsightFeed } from "./hooks/useInsightFeed";
import { useAvailableCapabilities } from "./hooks/useAvailableCapabilities";
import { useProductQuickActions } from "./hooks/useProductQuickActions";
import { useRealitySignals } from "./hooks/useRealitySignals";

interface MyRealityExperienceProps {
  initialModel: MyRealityModel;
  auth?: any;
  actions?: React.ReactNode;
  onInsightAction?: (insightId: string) => void;
  showActivity?: boolean;
  breadcrumbItems?: readonly any[]; // Align with contracts BreadcrumbItem type
  productId?: string;
}

export function MyRealityExperience({ 
  initialModel, 
  auth,
  actions,
  onInsightAction,
  showActivity = true,
  breadcrumbItems,
  productId = "default",
}: MyRealityExperienceProps) {
  // Controller owns ALL business logic, realtime, and state management
  // Experience = pure composition of building blocks (PRESENTATION CONSTITUTION #8)
  const {
    model,
    isConnected,
    pendingEvents,
    dispatchAction,
    categorizedWorks,
    isLoading,
    hasError,
    errorMessage,
    refreshModel,
  } = useMyRealityController({ initialModel });
  
  // const headerDescription = "A summary of your work items that require action or are in progress.";

  // Handle work click navigation - only navigation, no business logic
  const handleWorkClick = useCallback((workId: string) => {
    window.location.href = `/work/${workId}`;
  }, []);

  // Default insight action handler - uses generic dispatcher, NO domain knowledge
  const handleInsightAction = useCallback((insightId: string) => {
    const insight = model.companion.insights.find(i => i.id === insightId);
    if (insight?.actionId && insight?.capabilityId) {
      // Generic action dispatch - works for ANY domain capability (PRESENTATION CONSTITUTION #2, #3)
      dispatchAction(insight.actionId, insight.workId, insight.capabilityId);
    } else if (insight?.actionId) {
      console.warn('[MyRealityExperience] Insight missing capabilityId, cannot dispatch action:', insight);
    }
    onInsightAction?.(insightId);
  }, [model.companion.insights, onInsightAction, dispatchAction]);

  const header: null = null;

  // Determine the top priority work item for the header
  const topPriorityWork = categorizedWorks.needsAttention[0] || model.priority.now[0];

  // Get execution status from hook
  const executionStatus = useExecutionStatus({ productId });

  // Get activity feed from hook
  const { activityFeed, isActivityLoading, refreshActivity } = useActivityFeed({ productId, limit: 10 });
  // Get insight feed from hook
  const { insightFeed, isInsightLoading, refreshInsights } = useInsightFeed({ productId, limit: 5 });
  // Get available capabilities from hook
  const { availableCapabilities, isCapabilitiesLoading } = useAvailableCapabilities({ productId });
  // Get quick actions based on available capabilities
  const quickActions = useProductQuickActions({ productId, availableCapabilities });
  // Get reality signals from hook
  const { realitySignals, isSignalsLoading, refreshSignals } = useRealitySignals({ productId, limit: 5 });

  const attentionSection = (
    <WorkSection
      title="What needs your attention"
      works={categorizedWorks.needsAttention}
      onWorkClick={handleWorkClick}
    />
  );

  const activeWorkSection = (
    <WorkSection
      title="Active Work"
      works={categorizedWorks.active}
      onWorkClick={handleWorkClick}
    />
  );

  const realitySignalsSection = (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-text-primary">Sinyal Realitas</h3>
      {realitySignals.length > 0 ? (
        <div className="space-y-2">
          {realitySignals.map((signal) => (
            <div key={signal.id} className="p-3 bg-surface-subtle rounded-lg border border-surface-border">
              <p className="text-sm text-text-primary">{signal.description}</p>
              <p className="text-xs text-text-muted mt-1">
                {new Date(signal.timestamp).toLocaleTimeString()} - {signal.source}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-text-secondary">Belum ada sinyal realitas terbaru.</p>
      )}
    </div>
  );

  // Combine all works for empty state check
  const allWorks = [...categorizedWorks.needsAttention, ...categorizedWorks.active, ...categorizedWorks.completed];

  // Sama persis dengan /work/page.tsx untuk konsistensi loading/error/empty states
  const mainContent = isLoading ? (
    <Card size="lg" className="text-center py-16">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-status-info" />
        <p className="text-text-secondary">Memuat realitas pekerjaan Anda...</p>
      </div>
    </Card>
  ) : hasError ? (
    <Card size="lg" className="text-center py-16 bg-surface-critical-subtle border border-critical-default">
      <div className="flex flex-col items-center gap-4">
        <FileText className="h-10 w-10 text-status-critical" />
        <p className="text-text-secondary">{errorMessage || "Terjadi kesalahan saat memuat data pekerjaan."}</p>
        <Button onClick={refreshModel} variant="solid">Coba Lagi</Button>
      </div>
    </Card>
  ) : allWorks.length === 0 ? (
    <Card size="lg" className="text-center py-16">
      <div className="flex flex-col items-center gap-4">
        <FileText className="h-10 w-10 text-status-info" />
        <p className="text-text-secondary">Belum ada pekerjaan yang terdaftar.</p>
      </div>
    </Card>
  ) : null;

  return (
    <MyRealityLayout
      header={
        <MyRealityHeader title="My Reality" />
      }
      breadcrumbItems={breadcrumbItems}
      attention={attentionSection}
      active={activeWorkSection}
      signals={realitySignalsSection}
      companion={insightFeed.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-text-primary">Wawasan EOS</h3>
          {insightFeed.map((insight) => (
            <div key={insight.id} className="p-4 bg-surface-subtle rounded-lg border border-surface-border">
              <p className="text-sm text-text-secondary">{insight.description}</p>
              {insight.actionId && (
                <Button
                  onClick={() => handleInsightAction(insight.id)}
                  variant="solid"
                  size="sm"
                  className="mt-2"
                >
                  {insight.actionLabel || "Tindak Lanjut"}
                </Button>
              )}
            </div>
          ))}
        </div>
      ) : undefined}
      activity={showActivity ? (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-text-primary">Aktivitas Terbaru</h3>
          {activityFeed.length > 0 ? (
            <div className="space-y-2">
              {activityFeed.map((activity) => (
                <div key={activity.id} className="p-2 bg-surface-subtle rounded-md border border-surface-border">
                  <p className="text-sm text-text-primary">{activity.description}</p>
                  <p className="text-xs text-text-muted">
                    {new Date(activity.timestamp).toLocaleTimeString()} - {activity.actor || "system"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-secondary">Belum ada aktivitas terbaru.</p>
          )}
        </div>
      ) : undefined}
      productId={productId}
      availableProducts={[
        { id: "default", name: "My Reality" },
        { id: "work-list", name: "Daftar Pekerjaan" },
      ]}
      onProductChange={(newProductId) => {
        console.log(`[MyRealityExperience] Product changed to ${newProductId}`);
      }}
      quickActions={quickActions}
      executionStatus={executionStatus}
    />
  );
}