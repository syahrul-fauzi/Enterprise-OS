// @ts-nocheck
/**
 * COMMSME L1 DEMAND INTAKE — End-to-End Test
 * LAYER 9: Executable test with real invocation (NO MOCKS)
 * Verifikasi bahwa demand intake pipeline berjalan sesuai kontrak eos-product-slice
 */
import assert from "node:assert/strict";
import { demandIntakeCommands, ProductListingRepository } from "../implementation/commands/demand-intake.commands.ts";

async function runDemandIntakeTest() {
  console.log("[COMMSME L1 TEST] Starting demand intake test...");
  
  const context = {
    tenant_id: "tenant-test-001",
    workspace_id: "workspace-test-001",
    actor_id: "actor-test-001"
  };
  
  console.log("[COMMSME L1 TEST] Using context:", context);

  const input = {
    title: "Spare Part Recovery Request - Gearbox Housing",
    description: "Customer needs reverse engineering for gearbox housing with 3 photos and STEP file",
    price: 1500000,
    sku: "SPARE-RECOVERY-001",
    category: "spare-part-recovery",
    stockQuantity: 1,
    workId: `work-demand-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  };

  console.log("[COMMSME L1 TEST] Invoking demand-intake.create...");
  
  const result = await demandIntakeCommands["demand-intake.create"](input, context);
  
  console.log("[COMMSME L1 TEST] Verifying result...");
  
  assert.ok(result, "Result harus terdefinisi");
  assert.ok(result.listing?.id, "Result harus memiliki listing id");
  assert.strictEqual(result.listing.category, "spare-part-recovery", "Category harus spare-part-recovery");
  assert.strictEqual(result.listing.status, "submitted", "Status harus submitted");
  assert.ok(result.listing.title.includes("Spare Part Recovery Request"), "Title harus sesuai dengan request");
  assert.ok(result.workId, "Result harus memiliki workId");
  assert.ok(result.faceProjection, "Result harus memiliki faceProjection");
  
  console.log("[COMMSME L1 TEST] Verifying persistence...");
  
  const savedListing = await ProductListingRepository.byId(result.listing.id);
  assert.ok(savedListing, "Listing harus tersimpan di repository");
  assert.strictEqual(savedListing.id, result.listing.id, "Saved listing id harus cocok");
  
  console.log(`[COMMSME L1 TEST] ✅ Demand intake created: ${result.listing.id}`);
  console.log(`[COMMSME L1 TEST] ✅ Status: ${result.listing.status}`);
  console.log(`[COMMSME L1 TEST] ✅ Persistence verified: ${savedListing.id}`);
  console.log("[COMMSME L1 TEST] All L1 tests passed!");
}

runDemandIntakeTest().catch(err => {
  console.error("[COMMSME L1 TEST] ❌ Test failed:", err);
  process.exit(1);
});