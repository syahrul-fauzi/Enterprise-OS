"use client";

import React from "react";
import { Card, Button } from "@repo/presentation-ui-system/atoms";
import { EmptyState, Breadcrumb, WorkRealityLoading } from "@repo/presentation-ui-system/molecules";
import type { BreadcrumbItem } from "@repo/presentation-ui-system/layouts";

export interface DetailTemplateProps {
  title?: string;
  subtitle?: string;
  content?: React.ReactNode;
  metadata?: Array<{
    label: string;
    value: string | number;
  }>;
  actions?: Array<{
    label: string;
    onClick: () => void;
    intent?: 'primary' | 'secondary' | 'danger';
  }>;
  breadcrumbItems?: readonly BreadcrumbItem[];
  isLoading?: boolean;
  error?: string | null;
  permissionDenied?: boolean;
}

export function DetailTemplate({
  title,
  subtitle,
  content,
  metadata,
  actions,
  breadcrumbItems,
  isLoading = false,
  error = null,
  permissionDenied = false,
}: DetailTemplateProps) {
  if (isLoading) {
    return <WorkRealityLoading />;
  }

  if (permissionDenied) {
    return (
      <div className="p-6">
        <EmptyState
          title="Permission Denied"
          description="You don't have access to view this item"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <EmptyState
          title="Error loading item"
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
          <div className="flex items-start justify-between">
            <div>
              {title && <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{title}</h1>}
              {subtitle && <p className="mt-2 text-gray-600 dark:text-gray-300">{subtitle}</p>}
            </div>
            {actions && actions.length > 0 && (
              <div className="flex gap-2">
                {actions.map((action, index) => (
                  <Button
                    key={index}
                    onClick={action.onClick}
                    intent={action.intent || 'secondary'}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        {metadata && metadata.length > 0 && (
          <Card className="p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {metadata.map((item, index) => (
                <div key={index}>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{item.label}</p>
                  <p className="text-lg font-medium text-gray-900 dark:text-white mt-1">{item.value}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {content && (
          <Card className="p-6">
            {content}
          </Card>
        )}
      </div>
    </div>
  );
}