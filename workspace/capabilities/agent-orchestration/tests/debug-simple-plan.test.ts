import { describe, it, expect } from "vitest";
import type { OrchestrationPlan } from "../implementation/contracts/index.js";

describe("Debug Simple Plan Creation", () => {
  it("should create a simple plan directly", () => {
    const simplePlan: OrchestrationPlan = {
      id: "test-simple-plan",
      name: "Test Simple Plan",
      description: "Test",
      status: "ready",
      workItems: [
        {
          id: "step-1",
          workflowId: "test-workflow",
          agentRole: "test-agent",
          description: "Test step",
          defaultInputs: {}
        }
      ]
    };
    
    console.log("Simple plan created:", simplePlan);
    expect(simplePlan).toBeDefined();
  });
});