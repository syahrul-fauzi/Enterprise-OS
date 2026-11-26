"use client";

import React from 'react';
import { WorkItemCard, type WorkItemCardProps } from './WorkItemCard';

export interface WorkListProps {
  workItems: WorkItemCardProps[];
  productId?: string;
}

export function WorkList({ workItems, productId }: WorkListProps) {
  const filteredItems = productId
    ? workItems.filter((item) => item.productId === productId)
    : workItems;

  return (
    <div className="space-y-4">
      {filteredItems.map((item) => (
        <WorkItemCard key={item.workId} {...item} />
      ))}
    </div>
  );
}