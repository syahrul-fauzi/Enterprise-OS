"use client";

import React from "react";
import { Card } from "@repo/presentation-ui-system/atoms";
import { WorkList, WorkItemCardProps, EmptyState, Breadcrumb } from "@repo/presentation-ui-system/molecules";
import type { BreadcrumbItem } from "@repo/presentation-ui-system/layouts";

export interface WorkspaceTemplateProps {
  workspaceName?: string;
  workspaceDescription?: string;
  workItems?: WorkItemCardProps[];
  breadcrumbItems?: readonly BreadcrumbItem[];
  onCreateWork?: () => void;
  onWorkClick?: (workId: string) => void;
  isLoading?: boolean;
  error?: string | null;
}

export function WorkspaceTemplate({
  workspaceName = "Workspace",
  workspaceDescription,
  workItems,
  breadcrumbItems,
  onCreateWork,
  onWorkClick,
  isLoading = false,
  error = null,
}: WorkspaceTemplateProps) {
  if (error) {
    return (
      <div className="p-6">
        <EmptyState
          title="Error loading workspace"
          description={error}
          actionLabel="Retry"
          onAction={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {breadcrumbItems && breadcrumbItems.length > 0 && (
        <div className="px-6 pt-4">
          <Breadcrumb items={breadcrumbItems} />
        </div>
      )}
      
      <div className="p-6">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{workspaceName}</h1>
              {workspaceDescription && (
                <p className="mt-2 text-gray-600 dark:text-gray-300">{workspaceDescription}</p>
              )}
            </div>
            {onCreateWork && (
              <button
                onClick={onCreateWork}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                New Work
              </button>
            )}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Work Items</h2>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                </Card>
              ))}
            </div>
          ) : workItems && workItems.length > 0 ? (
            <div className="space-y-4">
              {workItems.map((item) => (
                <div key={item.workId} onClick={() => onWorkClick?.(item.workId)} className="cursor-pointer">
                  <WorkList workItems={[item]} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No work items in this workspace"
              description="Create your first work item to get started"
              actionLabel="Create Work"
              onAction={onCreateWork}
            />
          )}
        </div>
      </div>
    </div>
  );
}