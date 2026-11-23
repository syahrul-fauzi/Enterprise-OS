"use client";

import React from "react";

interface ReadinessMetric {
  name: string;
  status: "PASS" | "FAIL" | "PENDING";
  percentage: number;
  description: string;
}

interface ProductionReadinessGateProps {
  metrics: ReadinessMetric[];
  overallStatus: "READY" | "NOT_READY" | "IN_PROGRESS";
  generatedAt: string;
}

export function ProductionReadinessGate({
  metrics,
  overallStatus,
  generatedAt,
}: ProductionReadinessGateProps) {
  const getOverallStatusColor = () => {
    if (overallStatus === "READY") return "bg-green-600";
    if (overallStatus === "IN_PROGRESS") return "bg-yellow-600";
    return "bg-red-600";
  };

  const getStatusColor = (status: string) => {
    if (status === "PASS") return "bg-green-500";
    if (status === "FAIL") return "bg-red-500";
    return "bg-yellow-500";
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Production Readiness Gate</h2>
          <p className="text-sm text-gray-500 mt-1">Generated: {generatedAt}</p>
        </div>
        <div className={`px-4 py-2 rounded-lg text-white font-semibold ${getOverallStatusColor()}`}>
          Overall: {overallStatus}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-gray-800">{metric.name}</h3>
              <span className={`w-3 h-3 rounded-full ${getStatusColor(metric.status)}`} />
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div
                className={`h-2 rounded-full ${getStatusColor(metric.status)}`}
                style={{ width: `${metric.percentage}%` }}
              />
            </div>
            <p className="text-xs text-gray-600">{metric.description}</p>
            <p className="text-right text-sm font-medium text-gray-700">{metric.percentage}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}