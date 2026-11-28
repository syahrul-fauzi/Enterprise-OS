import { describe, it, expect } from "vitest";
import { OrchestrationPlanRepositoryInMemory } from "../implementation/repository/orchestration-plan.repository.js";

describe("Debug Reorder Plans", () => {
  it("should list all plans before reordering", () => {
    const plans = OrchestrationPlanRepositoryInMemory.list();
    console.log("Before reorder - Total plans:", plans.length);
    console.log("Before reorder - Plan IDs:", plans.map(p => p.id));
  });
});