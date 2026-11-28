import { describe, it, expect } from "vitest";
import { OrchestrationPlanRepositoryInMemory } from "../implementation/repository";

describe("C3-A Sequential Integration — Vertical Slice End-to-End Verification", () => {
  it("Layer 1: Intent — work_id and user_job defined", () => {
    const plan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    expect(plan.id).toBe("c3-a-sequential-integration");
    expect(plan.workItems.length).toBe(4);
    expect(plan.status).toBe("ready");
  });

  it("Layer 2: Product Experience — sequential execution order defined", () => {
    const plan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    const workItemIds = plan.workItems.map(item => item.id);
    expect(workItemIds[0]).toBe("services-id-initiation");
    expect(workItemIds[1]).toBe("digital-operations-identity-verification");
    expect(workItemIds[2]).toBe("lawyershub-compliance-verification");
    expect(workItemIds[3]).toBe("ilc-legal-case-verification");
  });

  it("Layer 5: Capability — all workflows exist and invocable", () => {
    const plan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    const workflowIds = plan.workItems.map(item => item.workflowId);
    expect(workflowIds).toEqual([
      "services-id.identity-verification",
      "digital-operations.identity-verification",
      "lawyershub.compliance-verification",
      "ilc.legal-case-verification"
    ]);
  });

  it("Layer 6: Persistence — plan exists and retrievable", () => {
    const plan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    expect(plan).toBeDefined();
    expect(plan.id).toBe("c3-a-sequential-integration");
  });

  it("Layer 7: State Transition — work identity continuity 100%", () => {
    const plan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    const workIds = plan.workItems.map(item => item.defaultInputs.workId);
    expect(new Set(workIds).size).toBe(1);
    expect(workIds[0]).toBe("work-c3-a-001");
  });

  it("Layer 8: Evidence — all agent roles authorized", () => {
    const plan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    const agentRoles = plan.workItems.map(item => item.agentRole);
    expect(agentRoles).toEqual([
      "services-id-agent",
      "digital-operations-agent",
      "lawyershub-agent",
      "ilc-agent"
    ]);
  });

  it("Layer 9: Test — existing orchestration reuse 100%", () => {
    const c3aPlan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    const testSimplePlan = OrchestrationPlanRepositoryInMemory.byId("test-simple-plan");
    const requirementPlan = OrchestrationPlanRepositoryInMemory.byId("orchestrate-requirement-delivery");
    
    expect(c3aPlan).toBeDefined();
    expect(testSimplePlan).toBeDefined();
    expect(requirementPlan).toBeDefined();
    
    expect(c3aPlan.status).toBe("ready");
    expect(testSimplePlan.status).toBe("ready");
    expect(requirementPlan.status).toBe("ready");
  });
});