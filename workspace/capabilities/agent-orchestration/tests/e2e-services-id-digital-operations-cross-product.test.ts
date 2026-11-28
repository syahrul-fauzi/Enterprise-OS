// @ts-nocheck
import { describe, it, expect } from "vitest";
import { agentOrchestrationService } from "../implementation/services/index.js";

// Mock workflowEngineService yang sesuai dengan signature yang dipanggil oleh agent-orchestration
const mockWorkflowEngine = {
  executeWorkflow: async (workflow) => {
    console.log("Mock executeWorkflow called with:", workflow);
    return {
      workflowId: workflow.workflowId,
      status: "passed",
      output: { verificationResult: "Identity verified successfully" }
    };
  }
};
(globalThis as any).__EOS_CANONICAL_WORKFLOW_ENGINE_SERVICE__ = mockWorkflowEngine;
console.log("Global workflow engine set:", globalThis.__EOS_CANONICAL_WORKFLOW_ENGINE_SERVICE__);

describe("EOS-CROSS-PRODUCT-003: Services.ID ↔ Digital Operations Cross-Product Identity Verification", () => {
  it("should list all available plans for debugging", () => {
    const plans = agentOrchestrationService.listPlans();
    console.log("Available plans:", plans.map(p => p.id));
    expect(plans).toBeDefined();
    expect(plans.length).toBeGreaterThan(0);
  });

  it("should dispatch cross-product identity verification with preserved Work identity", async () => {
    const workId = "EOS-CROSS-PRODUCT-003";
    
    const dispatchInput = {
      planId: "services-id-digital-operations-identity-verification",
      inputs: {
        workId: workId,
        serviceRequestDetails: {
          serviceId: "SV-ID-004",
          identityClaimId: "IC-001"
        }
      },
      productContext: {
        requesterProduct: "services-id",
        responderProduct: "digital-operations",
        requestContext: {
          verificationType: "identity",
          priority: "high"
        }
      }
    };
    console.log("Dispatch input:", dispatchInput);
    const dispatchResult = await agentOrchestrationService.dispatch(dispatchInput);
    console.log("Dispatch result:", dispatchResult);
    console.log("Dispatch result output:", dispatchResult.output);
    console.log("Dispatch result output keys:", Object.keys(dispatchResult.output));
    expect(dispatchResult).toBeDefined();
    expect(dispatchResult.output).toBeDefined();
    expect(dispatchResult.output.workId).toBe(workId);
    expect(dispatchResult.status).toBe("completed");
    expect(dispatchResult.steps).toBeDefined();
    expect(dispatchResult.steps.length).toBe(3);
    expect(dispatchResult.steps.every(step => step.status === "passed")).toBe(true);
    expect(dispatchResult.output.totalSteps).toBe(3);
    expect(dispatchResult.output.passedSteps).toBe(3);
  });

  it("should list available orchestration plans including cross-product identity verification plan", () => {
    const plans = agentOrchestrationService.listPlans();
    
    expect(plans).toBeDefined();
    const crossProductPlan = plans.find(plan => plan.id === "services-id-digital-operations-identity-verification");
    expect(crossProductPlan).toBeDefined();
    expect(crossProductPlan?.status).toBe("ready");
    expect(crossProductPlan?.workItems.length).toBe(3);
  });

  it("should retrieve cross-product identity verification plan by ID", () => {
    const plan = agentOrchestrationService.getPlan({ planId: "services-id-digital-operations-identity-verification" });
    
    expect(plan).toBeDefined();
    expect(plan?.id).toBe("services-id-digital-operations-identity-verification");
    expect(plan?.name).toBe("Services.ID ↔ Digital Operations Identity Verification");
    expect(plan?.status).toBe("ready");
    expect(plan?.workItems.length).toBe(3);
  });
});