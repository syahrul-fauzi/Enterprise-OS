"use client";

import React from "react";
import { Card } from "@repo/presentation-ui-system/atoms";
import { WorkList, WorkItemCardProps, EmptyState, Breadcrumb } from "@repo/presentation-ui-system/molecules";
import type { BreadcrumbItem } from "@repo/presentation-ui-system/layouts";

export interface DashboardTemplateProps {
  title?: string;
  subtitle?: string;
  workItems?: WorkItemCardProps[];
  stats?: Array<{
    label: string;
    value: string | number;
    icon?: React.ReactNode;
  }>;
  breadcrumbItems?: readonly BreadcrumbItem[];
  onCreateWork?: () => void;
  onWorkClick?: (workId: string) => void;
  isLoading?: boolean;
  error?: string | null;
}

export function DashboardTemplate({
  title = "Dashboard",
  subtitle,
  workItems,
  stats,
  breadcrumbItems,
  onCreateWork,
  onWorkClick,
  isLoading = false,
  error = null,
}: DashboardTemplateProps) {
  if (error) {
    return (
      <div className="p-6">
        <EmptyState
          title="Error loading dashboard"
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-gray-600 dark:text-gray-300">{subtitle}</p>}
        </div>

        {stats && stats.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                  </div>
                  {stat.icon && <div className="text-gray-400">{stat.icon}</div>}
                </div>
              </Card>
            ))}
          </div>
        )}

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Work</h2>
            {onCreateWork && (
              <button
                onClick={onCreateWork}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Work
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                </Card>
              ))}
            </div>
          ) : workItems && workItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {workItems.map((item) => (
                <div key={item.workId} onClick={() => onWorkClick?.(item.workId)} className="cursor-pointer">
                  <WorkList workItems={[item]} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No work items yet"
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