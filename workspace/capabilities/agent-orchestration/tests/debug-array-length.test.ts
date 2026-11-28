import { describe, it, expect } from "vitest";
import { OrchestrationPlanRepositoryInMemory } from "../implementation/repository/orchestration-plan.repository.js";

describe("Debug PLANS Array Length", () => {
  it("should check the length of PLANS array and verify C3-A is included", () => {
    const plans = OrchestrationPlanRepositoryInMemory.list();
    console.log("Total plans returned by list():", plans.length);
    
    // Check if C3-A is in the list
    const c3aInList = plans.some(p => p.id === "c3-a-sequential-integration");
    console.log("C3-A is in list:", c3aInList);
    
    // Check each plan ID
    plans.forEach((plan, index) => {
      console.log(`Plan ${index + 1}: ${plan.id}`);
    });
    
    // Try to get C3-A directly
    const c3aPlan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    console.log("C3-A plan from byId():", c3aPlan);
    
    // Assertions
    expect(plans.length).toBe(11);
    expect(c3aInList).toBe(true);
    expect(c3aPlan).toBeDefined();
  });
});