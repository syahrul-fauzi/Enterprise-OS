import { describe, it, expect } from "vitest";
import { PLANS } from "../implementation/repository/orchestration-plan.repository.js";

describe("Debug Repository Imports", () => {
  it("should import PLANS array directly", () => {
    console.log("PLANS array length:", PLANS.length);
    console.log("PLANS array:", PLANS);
    console.log("PLANS array IDs:", PLANS.map(p => p.id));
    
    const c3aPlan = PLANS.find(p => p.id === "c3-a-sequential-integration");
    console.log("C3-A plan in PLANS:", c3aPlan);
    
    expect(PLANS.length).toBeGreaterThanOrEqual(11);
    expect(c3aPlan).toBeDefined();
  });
});