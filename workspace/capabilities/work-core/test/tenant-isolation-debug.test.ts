import { describe, it, expect } from "vitest";
import { WorkRepositoryInMemory, resetWorkRepositoryInMemory } from "../implementation/repository/work-inmemory.repository.js";
import { getNow } from "@repo/core-kernel/time/time.provider.js";

describe("Tenant Isolation Debug", () => {
  it("should debug save() and atomicClaim()", async () => {
    resetWorkRepositoryInMemory();
    
    const work = await WorkRepositoryInMemory.save({
      title: "Test Work",
      actorId: "actor-1",
      tenantId: "tenant-1",
      workspaceId: "workspace-1",
      status: "draft"
    });
    
    console.log("Saved work:", JSON.stringify(work, null, 2));
    console.log("work.tenantId:", work.tenantId);
    console.log("work.previousExecutionIds:", work.previousExecutionIds);
    console.log("work.status:", work.status);
    
    const foundWork = await WorkRepositoryInMemory.byIdWithinTenant(work.id, "tenant-1");
    console.log("Found work byIdWithinTenant:", JSON.stringify(foundWork, null, 2));
    
    if (foundWork) {
      try {
        const claimedWork = await WorkRepositoryInMemory.atomicClaim(
          foundWork.id,
          "actor-1",
          "execution-1",
          foundWork.version,
          ["draft", "ready"],
          false,
          300000
        );
        console.log("Claimed work:", JSON.stringify(claimedWork, null, 2));
      } catch (error) {
        console.error("atomicClaim error:", error);
      }
    }
  });
});