"use client";

import { useEffect, useState } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

export default function DashboardPage() {
  const [growthDashboard, setGrowthDashboard] = useState<any>(null);
  const [biDashboard, setBiDashboard] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboards = async () => {
      setIsLoading(true);
      try {
        const context = {
          tenant_id: "tenant-commsme-001",
          workspace_id: "workspace-commsme-001",
          actor_id: "actor-admin-001"
        };
        
        const growthResult = await capabilityRegistry.invokeAsync("commerce-product", "growth.dashboard", {}, context);
        const biResult = await capabilityRegistry.invokeAsync("commerce-product", "bi.dashboard", {}, context);
        
        setGrowthDashboard(growthResult.dashboard);
        setBiDashboard(biResult);
      } catch (error) {
        console.error("Failed to load dashboards:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboards();
  }, []);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">COMMSME Business Dashboard</h1>
        <div className="p-4 border rounded">Loading dashboard metrics...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">COMMSME Business Dashboard</h1>
      
      {growthDashboard && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-6 border rounded-lg bg-white shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Total Demand</p>
            <p className="text-3xl font-bold">{growthDashboard.summary.totalDemand || 0}</p>
          </div>
          <div className="p-6 border rounded-lg bg-white shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Total Providers</p>
            <p className="text-3xl font-bold">{growthDashboard.summary.totalProviders || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Verified: {growthDashboard.summary.verifiedProviders || 0}</p>
          </div>
          <div className="p-6 border rounded-lg bg-white shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Total Offers</p>
            <p className="text-3xl font-bold">{growthDashboard.summary.totalOffers || 0}</p>
          </div>
          <div className="p-6 border rounded-lg bg-white shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Total Pipelines</p>
            <p className="text-3xl font-bold">{growthDashboard.summary.totalPipelines || 0}</p>
          </div>
        </div>
      )}

      {biDashboard && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="p-6 border rounded-lg bg-white shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Conversion to Matched</p>
            <p className="text-3xl font-bold">{biDashboard.pipelineMetrics.conversionRateToMatched || 0}%</p>
          </div>
          <div className="p-6 border rounded-lg bg-white shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Conversion to Proposed</p>
            <p className="text-3xl font-bold">{biDashboard.pipelineMetrics.conversionRateToProposed || 0}%</p>
          </div>
          <div className="p-6 border rounded-lg bg-white shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Total Pipeline Value</p>
            <p className="text-3xl font-bold">Rp {(biDashboard.pipelineMetrics.totalPipelineValue || 0).toLocaleString()}</p>
          </div>
        </div>
      )}

      {growthDashboard && growthDashboard.pipelineStatusBreakdown && (
        <div className="p-6 border rounded-lg bg-white shadow-sm mb-8">
          <h2 className="text-xl font-semibold mb-4">Pipeline Status Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {Object.entries(growthDashboard.pipelineStatusBreakdown).map(([status, count]) => (
              <div key={status} className="text-center p-4 border rounded">
                <p className="text-sm text-gray-600 capitalize mb-1">{status}</p>
                <p className="text-2xl font-bold">{count as number}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {growthDashboard && growthDashboard.unitEconomics && (
        <div className="p-6 border rounded-lg bg-white shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Unit Economics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-2">Average Price per Offer</p>
              <p className="text-2xl font-bold">Rp {(growthDashboard.unitEconomics.avgPricePerOffer || 0).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">Conversion Rate</p>
              <p className="text-2xl font-bold">{(growthDashboard.unitEconomics.conversionRate || 0).toFixed(2)}x</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}