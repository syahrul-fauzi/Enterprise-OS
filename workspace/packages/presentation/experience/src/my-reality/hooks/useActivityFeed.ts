"use client";

import { useState, useEffect } from "react";

interface ActivityItem {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  actor?: string;
  workId?: string;
}

interface UseActivityFeedOptions {
  productId?: string;
  limit?: number;
}

interface UseActivityFeedResult {
  activityFeed: ActivityItem[];
  isActivityLoading: boolean;
  refreshActivity: () => Promise<void>;
}

export function useActivityFeed(options: UseActivityFeedOptions = {}): UseActivityFeedResult {
  const { productId, limit = 10 } = options;
  const [activityFeed, setActivityFeed] = useState<ActivityItem[]>([]);
  const [isActivityLoading, setIsActivityLoading] = useState(true);

  const fetchActivity = async () => {
    setIsActivityLoading(true);
    try {
      const response = await fetch("/api/activity/recent");
      if (response.ok) {
        const data = await response.json();
        let activities = data.activities || [];
        
        // Filter activities by productId if provided (FACE boundary enforcement)
        if (productId) {
          activities = activities.filter((a: any) => a.productId === productId);
        }
        
        // Sort by timestamp descending and limit results
        activities = activities
          .sort((a: ActivityItem, b: ActivityItem) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, limit);
        
        setActivityFeed(activities);
      }
    } catch (error) {
      console.error("[useActivityFeed] Failed to fetch activity feed:", error);
    } finally {
      setIsActivityLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
    const interval = setInterval(fetchActivity, 10000); // Poll setiap 10 detik
    return () => clearInterval(interval);
  }, [productId, limit]);

  return { activityFeed, isActivityLoading, refreshActivity: fetchActivity };
}