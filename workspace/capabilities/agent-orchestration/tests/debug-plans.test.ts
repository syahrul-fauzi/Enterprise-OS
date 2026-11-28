import { describe, it, expect } from "vitest";
import { OrchestrationPlanRepositoryInMemory } from "../implementation/repository/orchestration-plan.repository.js";

describe("Debug Orchestration Plans", () => {
  it("should list all available plans", () => {
    const plans = OrchestrationPlanRepositoryInMemory.list();
    console.log("Total plans:", plans.length);
    console.log("Plan IDs:", plans.map(p => p.id));
    
    const c3aPlan = OrchestrationPlanRepositoryInMemory.byId("c3-a-sequential-integration");
    console.log("C3-A plan:", c3aPlan);
    
    expect(plans.length).toBeGreaterThanOrEqual(11);
    expect(c3aPlan).toBeDefined();
  });
});