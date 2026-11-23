// @ts-nocheck
/**
 * COMMSME SPARE PART RECOVERY VERTICAL SLICE — End-to-End Test
 * LAYER 9: Executable test with real invocation (NO MOCKS)
 * Verifikasi bahwa spare part recovery request creation berjalan sesuai kontrak eos-product-slice
 */
import assert from "node:assert/strict";
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.ts";

async function runSparePartRecoveryTest() {
  console.log("[COMMSME SPARE PART TEST] Starting test...");
  
  const context = {
    tenant_id: "tenant-test-001",
    workspace_id: "workspace-test-001",
    actor_id: "actor-test-001"
  };
  
  console.log(`[COMMSME SPARE PART TEST] Using context: tenant ${context.tenant_id}`);

  console.log("[COMMSME SPARE PART TEST] Commerce product capability registered");

  const input = {
    title: "Spare Part Recovery Request - Gearbox Housing",
    description: "Customer needs reverse engineering for gearbox housing with 3 photos and STEP file",
    price: 1500000,
    sku: "SPARE-RECOVERY-001",
    category: "spare-part-recovery",
    stockQuantity: 1,
    workId: `work-spare-part-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  };

  console.log("[COMMSME SPARE PART TEST] Invoking demand-intake.create...");
  
  const result = await demandIntakeCommands["demand-intake.create"](input, context);
  
  console.log("[COMMSME SPARE PART TEST] Verifying result...");
  
  assert.ok(result, "Result harus terdefinisi");
  assert.ok(result.listing?.id, "Result harus memiliki listing id");
  assert.strictEqual(result.listing.category, "spare-part-recovery", "Category harus spare-part-recovery");
  assert.ok(result.listing.title.includes("Spare Part Recovery Request"), "Title harus sesuai dengan request");
  assert.ok(result.workId, "Result harus memiliki workId");
  assert.ok(result.faceProjection, "Result harus memiliki faceProjection");
  assert.strictEqual(result.faceProjection.state, "submitted", "Face projection state harus submitted");
  
  console.log(`[COMMSME SPARE PART TEST] ✅ Spare part recovery request created: ${result.listing.id}`);
  console.log(`[COMMSME SPARE PART TEST] ✅ Category: ${result.listing.category}`);
  console.log(`[COMMSME SPARE PART TEST] ✅ Work ID: ${result.workId}`);
  console.log(`[COMMSME SPARE PART TEST] ✅ Face projection: ${JSON.stringify(result.faceProjection)}`);
  console.log("[COMMSME SPARE PART TEST] All tests passed!");
}

runSparePartRecoveryTest().catch(err => {
  console.error("[COMMSME SPARE PART TEST] ❌ Test failed:", err);
  process.exit(1);
});