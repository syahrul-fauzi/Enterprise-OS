// @ts-nocheck
import { describe, it, expect } from "vitest";
import { operationalOwnershipService } from "./operational-ownership.service.js";

describe("OperationalOwnershipService", () => {
  it("should assign operational owner to a capability", () => {
    const owner = {
      owner_id: "test-owner-1",
      owner_label: "Test Owner",
      owner_type: "human" as const,
    };

    operationalOwnershipService.assignOperationalOwner("test-capability-1", "test-product-1", owner);
    const retrievedOwner = operationalOwnershipService.getOperationalOwner("test-capability-1");
    
    expect(retrievedOwner).toBeDefined();
    expect(retrievedOwner?.owner_id).toBe("test-owner-1");
    expect(retrievedOwner?.owner_label).toBe("Test Owner");
  });

  it("should verify ownership exists for a capability", () => {
    const owner = {
      owner_id: "test-owner-2",
      owner_label: "Test Owner 2",
      owner_type: "human" as const,
    };

    operationalOwnershipService.assignOperationalOwner("test-capability-2", "test-product-2", owner);
    const hasOwnership = operationalOwnershipService.verifyOwnership("test-capability-2");
    
    expect(hasOwnership).toBe(true);
  });

  it("should return false for capabilities without assigned ownership", () => {
    const hasOwnership = operationalOwnershipService.verifyOwnership("nonexistent-capability");
    expect(hasOwnership).toBe(false);
  });

  it("should list all active ownership mappings", () => {
    const mappings = operationalOwnershipService.listAllActiveMappings();
    expect(Array.isArray(mappings)).toBe(true);
  });
});