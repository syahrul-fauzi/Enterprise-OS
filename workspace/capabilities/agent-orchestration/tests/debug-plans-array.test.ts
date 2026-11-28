import { describe, it, expect } from "vitest";
import { PLANS } from "../implementation/repository/orchestration-plan.repository.js";

describe("Debug PLANS Array", () => {
  it("should contain test-simple-plan and c3-a-sequential-integration", () => {
    console.log("Total PLANS length:", PLANS.length);
    console.log("PLANS IDs:", PLANS.map(p => p.id));
    
    const testPlan = PLANS.find(p => p.id === "test-simple-plan");
    const c3aPlan = PLANS.find(p => p.id === "c3-a-sequential-integration");
    
    console.log("Test plan:", testPlan);
    console.log("C3-A plan:", c3aPlan);
    
    expect(PLANS.length).toBeGreaterThanOrEqual(12);
    expect(testPlan).toBeDefined();
    expect(c3aPlan).toBeDefined();
  });
});