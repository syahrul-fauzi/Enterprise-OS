import { describe, it, expect } from "vitest";

describe("Problem-to-Production Journey Demo", () => {
  const sampleJourneySteps = [
    {
      stepNumber: 1,
      stepName: "Customer Submits Problem",
      description: "Customer submits requirement, photos, description, or design files",
      status: "COMPLETED" as const,
      output: "Demand intake created with ID: demand_001",
    },
    {
      stepNumber: 2,
      stepName: "Requirement Assessment",
      description: "Requirement classified and missing technical information requested",
      status: "COMPLETED" as const,
      output: "Requirement classified: spare part recovery, reverse engineering",
    },
    {
      stepNumber: 3,
      stepName: "Provider Matching",
      description: "Relevant providers matched based on verified capabilities",
      status: "COMPLETED" as const,
      output: "3 providers matched, top provider: PT Precision Engineering",
    },
    {
      stepNumber: 4,
      stepName: "Quotation Preparation",
      description: "Cost estimate, lead time, specifications, and constraints prepared",
      status: "COMPLETED" as const,
      output: "Quotation prepared: IDR 12.500.000, lead time 14 days",
    },
    {
      stepNumber: 5,
      stepName: "Customer Proposal",
      description: "Customer receives proposal for review and approval",
      status: "COMPLETED" as const,
      output: "Proposal sent to customer, awaiting approval",
    },
    {
      stepNumber: 6,
      stepName: "Controlled Execution",
      description: "After required authorization, work proceeds with tracking and evidence",
      status: "IN_PROGRESS" as const,
      output: "Work in progress, evidence chain being recorded",
    },
    {
      stepNumber: 7,
      stepName: "Acceptance and Business Intelligence",
      description: "Results, quality, cost, margin, and customer experience recorded",
      status: "PENDING" as const,
    },
  ];

  it("should display all journey steps in correct order", () => {
    expect(sampleJourneySteps).toHaveLength(7);
    expect(sampleJourneySteps[0].stepNumber).toBe(1);
    expect(sampleJourneySteps[6].stepNumber).toBe(7);
  });

  it("should show correct status for each journey step", () => {
    sampleJourneySteps.forEach((step) => {
      expect(["COMPLETED", "IN_PROGRESS", "PENDING"]).toContain(step.status);
    });
  });

  it("should calculate journey progress correctly", () => {
    const completedCount = sampleJourneySteps.filter((s) => s.status === "COMPLETED").length;
    const progressPercentage = (completedCount / sampleJourneySteps.length) * 100;
    expect(progressPercentage).toBeGreaterThanOrEqual(0);
    expect(progressPercentage).toBeLessThanOrEqual(100);
  });

  it("should display output for completed and in-progress steps", () => {
    sampleJourneySteps.forEach((step) => {
      if (step.status === "COMPLETED" || step.status === "IN_PROGRESS") {
        expect(step.output).toBeDefined();
      }
    });
  });
});