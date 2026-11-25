// @ts-nocheck
/**
 * COMMSME L1 DEMAND INTAKE — End-to-End Test
 * Verifikasi bahwa demand intake pipeline terintegrasi penuh dengan work-core
 */
import assert from "node:assert/strict";
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.ts";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.js";
import { SessionId } from "@repo/contracts-core";

async function runDemandIntakeTest() {
  console.log("[COMMSME L1 TEST] Starting demand intake integration test...");
  
  const sessionRepository = SessionRepositoryInMemory;
  const session = await sessionRepository.create({
    id: SessionId("session-demand-test-001"),
    tenantId: "tenant-test-001",
    workspaceId: "workspace-test-001",
    actorId: "actor-test-001",
    actorLabel: "Test Customer",
    userId: "user-test-001",
    productId: "commsme.default",
    isAgent: false,
    issuedAt: new Date(),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    revokedAt: null,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  const context = {
    tenant_id: session.tenantId,
    workspace_id: session.workspaceId,
    actor_id: session.actorId,
    session_id: session.id
  };
  
  console.log("[COMMSME L1 TEST] Using context:", context);

  const result = await demandIntakeCommands["demand-intake.create"]({
    title: "Sparpart Mesin CNC Rusak",
    description: "Butuh gear pengganti untuk mesin CNC, material stainless steel",
    category: "spare-part-recovery",
    workId: "work-demand-001"
  }, context);

  console.log("[COMMSME L1 TEST] Result:", JSON.stringify(result, null, 2));
  
  assert.strictEqual(result.demand.status, "draft", "Status harus draft (terintegrasi work-core)");
  assert.strictEqual(result.workId, "work-demand-001", "Work ID harus sesuai");
  assert.ok(result.faceProjection, "FACE projection harus ada");
  
  console.log("[COMMSME L1 TEST] ✅ All tests passed! Demand intake terintegrasi penuh dengan work-core");
}

runDemandIntakeTest().catch(err => {
  console.error("[COMMSME L1 TEST] ❌ Test failed:", err);
  process.exit(1);
});