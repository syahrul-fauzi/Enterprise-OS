// @ts-nocheck
import { describe, it, expect } from "vitest";
import { agentOrchestrationService } from "../implementation/services/index.js";

// Mock workflowEngineService yang sesuai dengan signature yang dipanggil oleh agent-orchestration
(globalThis as any).__EOS_CANONICAL_WORKFLOW_ENGINE_SERVICE__ = {
  executeWorkflow: async (workflow) => {
    return {
      workflowId: workflow.workflowId,
      status: "passed",
      output: { verificationResult: "Compliance verified successfully" }
    };
  }
};

describe("EOS Cross-Product Agent Execution & Interoperability", () => {
  it("should dispatch cross-product compliance verification with preserved Work identity", async () => {
    const workId = "EOS-CROSS-PRODUCT-001";
    
    const dispatchResult = await agentOrchestrationService.dispatch({
      planId: "cross-product-compliance-verification",
      inputs: {
        workId: workId,
        operationalWorkflowDetails: {
          name: "New Customer Onboarding Flow",
          description: "Digital Operations new customer onboarding process requiring legal compliance verification"
        }
      },
      productContext: {
        requesterProduct: "digital-operations",
        responderProduct: "lawyershub",
        requestContext: {
          workflowType: "operational",
          complianceDomain: "legal",
          priority: "high"
        }
      }
    });

    expect(dispatchResult.output.workId).toBe(workId);
    expect(dispatchResult.status).toBe("completed");
    expect(dispatchResult.steps.length).toBe(3);
    expect(dispatchResult.steps.every(step => step.status === "passed")).toBe(true);
    expect(dispatchResult.output.totalSteps).toBe(3);
    expect(dispatchResult.output.passedSteps).toBe(3);
  });

  it("should list available orchestration plans including cross-product plan", () => {
    const plans = agentOrchestrationService.listPlans();
    
    const crossProductPlan = plans.find(plan => plan.id === "cross-product-compliance-verification");
    expect(crossProductPlan).toBeDefined();
    expect(crossProductPlan?.status).toBe("ready");
    expect(crossProductPlan?.workItems.length).toBe(3);
  });

  it("should retrieve cross-product plan by ID", () => {
    const plan = agentOrchestrationService.getPlan({ planId: "cross-product-compliance-verification" });
    
    expect(plan).toBeDefined();
    expect(plan?.id).toBe("cross-product-compliance-verification");
  });
});