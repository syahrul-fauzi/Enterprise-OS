import { describe, it, expect } from "vitest";
import { OrchestrationPlanRepositoryInMemory } from "../implementation/repository/orchestration-plan.repository.js";

describe("Debug Plan Order", () => {
  it("should list all plans in order and check for C3-A", () => {
    const plans = OrchestrationPlanRepositoryInMemory.list();
    console.log("Total plans:", plans.length);
    
    // Print each plan with its index
    plans.forEach((plan, index) => {
      console.log(`Index ${index}: ${plan.id}`);
    });
    
    // Check if any plan has a syntax error
    plans.forEach((plan, index) => {
      try {
        JSON.stringify(plan);
        console.log(`Plan ${index} is valid JSON`);
      } catch (e) {
        console.error(`Plan ${index} has JSON error:`, e);
      }
    });
    
    expect(plans.length).toBeGreaterThan(10);
  });
});