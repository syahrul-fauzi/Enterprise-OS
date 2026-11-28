// @ts-nocheck
import { describe, it, expect } from "vitest";
import { agentOrchestrationService } from "../implementation/services/index.js";

// Mock workflowEngineService yang sesuai dengan signature yang dipanggil oleh agent-orchestration
(globalThis as any).__EOS_CANONICAL_WORKFLOW_ENGINE_SERVICE__ = {
  executeWorkflow: async (workflow) => {
    return {
      workflowId: workflow.workflowId,
      status: "passed",
      output: { verificationResult: "ILC compliance verified successfully" }
    };
  }
};

describe("EOS-CROSS-PRODUCT-002: LawyersHub ↔ ILC Cross-Product Compliance Verification", () => {
  it("should list all available plans including LawyersHub ↔ ILC plan", () => {
    const plans = agentOrchestrationService.listPlans();
    console.log("Available plans:", plans.map(p => p.id));
    expect(plans).toBeDefined();
    expect(plans.length).toBeGreaterThan(0);
    expect(plans.some(p => p.id === "lawyershub-ilc-compliance-verification")).toBe(true);
  });

  it("should dispatch cross-product ILC compliance verification with preserved Work identity", async () => {
    const workId = "EOS-CROSS-PRODUCT-002";
    
    const dispatchResult = await agentOrchestrationService.dispatch({
      planId: "lawyershub-ilc-compliance-verification",
      inputs: {
        workId: workId,
        ilcRequestDetails: {
          firmRegistrationId: "FRM-001",
          practiceArea: "corporate"
        }
      },
      productContext: {
        requesterProduct: "lawyershub",
        responderProduct: "ilc",
        requestContext: {
          verificationType: "compliance",
          priority: "normal"
        }
      }
    });

    expect(dispatchResult).toBeDefined();
    expect(dispatchResult.output).toBeDefined();
    expect(dispatchResult.output.workId).toBe(workId);
    expect(dispatchResult.status).toBe("completed");
    expect(dispatchResult.steps).toBeDefined();
    expect(dispatchResult.steps.length).toBe(3);
  });

  it("should retrieve LawyersHub ↔ ILC cross-product plan by ID", () => {
    const plan = agentOrchestrationService.getPlan({ planId: "lawyershub-ilc-compliance-verification" });
    expect(plan).toBeDefined();
    expect(plan.id).toBe("lawyershub-ilc-compliance-verification");
    expect(plan.workItems.length).toBe(3);
  });
});