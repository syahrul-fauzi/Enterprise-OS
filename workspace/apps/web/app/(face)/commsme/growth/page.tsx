"use client";

import { useEffect, useState } from "react";

interface GrowthPageProps {}

export default function GrowthPage({}: GrowthPageProps) {
  const [viewProjection, setViewProjection] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadViewProjection = async () => {
      try {
        const response = await fetch("/api/capabilities/commerce-product/getGrowthDashboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ actorRole: "growth" }),
        });
        const data = await response.json();
        setViewProjection(data.viewProjection);
      } catch (error) {
        console.error("Failed to load view projection:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadViewProjection();
  }, []);

  if (isLoading) {
    return <div className="p-8">Loading Growth view...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">COMMSME — Growth Dashboard</h1>
      {viewProjection && (
        <div className="mb-6 p-4 border rounded">
          <h3 className="font-semibold mb-2">Allowed Actions:</h3>
          <ul className="list-disc pl-5">
            {viewProjection.allowedActions?.map((action: string, i: number) => (
              <li key={i}>{action}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-4">
        <button className="p-4 border rounded hover:bg-gray-50">View Business Metrics</button>
        <button className="p-4 border rounded hover:bg-gray-50">View Conversion Rates</button>
        <button className="p-4 border rounded hover:bg-gray-50">View Unit Economics</button>
        <button className="p-4 border rounded hover:bg-gray-50">Export Reports</button>
      </div>
    </div>
  );
}