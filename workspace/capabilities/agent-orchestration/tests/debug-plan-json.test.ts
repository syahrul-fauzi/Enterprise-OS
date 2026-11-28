import { describe, it, expect } from "vitest";
import { OrchestrationPlanRepositoryInMemory } from "../implementation/repository/orchestration-plan.repository.js";

describe("Debug Plan JSON Validity", () => {
  it("should verify all plans are valid JSON and can be serialized", () => {
    const plans = OrchestrationPlanRepositoryInMemory.list();
    
    plans.forEach((plan, index) => {
      console.log(`Checking plan ${index}: ${plan.id}`);
      
      // Try to serialize the plan
      const serialized = JSON.stringify(plan);
      expect(serialized).toBeDefined();
      
      // Try to deserialize it back
      const deserialized = JSON.parse(serialized);
      expect(deserialized.id).toBe(plan.id);
      
      console.log(`Plan ${index} serialized successfully: ${deserialized.id}`);
    });
    
    // Try to get C3-A directly
    const c3aPlan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    console.log("C3-A plan from byId:", c3aPlan);
    
    // If C3-A is not found, check if it's in the PLANS array directly
    // We'll add a temporary test to check the raw PLANS array
  });
});