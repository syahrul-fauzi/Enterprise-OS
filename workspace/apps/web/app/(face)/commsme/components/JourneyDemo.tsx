"use client";

import React from "react";

interface JourneyStep {
  stepNumber: number;
  stepName: string;
  description: string;
  status: "COMPLETED" | "IN_PROGRESS" | "PENDING";
  output?: string;
}

interface JourneyDemoProps {
  journeySteps: JourneyStep[];
  journeyName: string;
  generatedAt: string;
}

export function JourneyDemo({ journeySteps, journeyName, generatedAt }: JourneyDemoProps) {
  const getStepColor = (status: string) => {
    if (status === "COMPLETED") return "bg-green-500";
    if (status === "IN_PROGRESS") return "bg-blue-500";
    return "bg-gray-300";
  };

  const getStepBorder = (status: string) => {
    if (status === "COMPLETED") return "border-green-500";
    if (status === "IN_PROGRESS") return "border-blue-500";
    return "border-gray-300";
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{journeyName}</h2>
          <p className="text-sm text-gray-500 mt-1">Generated: {generatedAt}</p>
        </div>
        <div className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold">
          Journey Active
        </div>
      </div>

      <div className="space-y-4">
        {journeySteps.map((step, index) => (
          <div key={index} className={`border-l-4 pl-4 py-2 ${getStepBorder(step.status)}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className={`w-4 h-4 rounded-full ${getStepColor(step.status)}`} />
                <h3 className="font-semibold text-gray-800">Step {step.stepNumber}: {step.stepName}</h3>
              </div>
              <span className={`px-2 py-1 text-xs rounded ${
                step.status === "COMPLETED" ? "bg-green-100 text-green-800" :
                step.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-800" :
                "bg-gray-100 text-gray-800"
              }`}>
                {step.status}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">{step.description}</p>
            {step.output && (
              <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-700">
                Output: {step.output}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}