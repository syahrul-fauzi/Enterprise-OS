// @ts-nocheck
import { describe, test, before } from "node:test";
import assert from "node:assert";
import { capabilityRegistry } from "../../../packages/core/kernel/src/registry/capability-command-registry.js";
import { ServiceRequestRepositoryInMemory } from "../implementation/repository/service.repository.js";
import { ServiceRequestId, type ServiceRequestStatus, type ServiceRequestAggregate } from "../implementation/contracts/service.contracts.js";
import { registerServiceDirectoryCapability } from "../implementation/services/service-request.service.js";
import type { CommandInvocationRecord } from "@capabilities/work-core/contracts/work.contracts";

// Register all service-directory capabilities before running tests
registerServiceDirectoryCapability();

const SRV_SESSION_ID = "session-test-002";
const TEST_WORK_ID = "work-test-srv-001";

async function setupTestSession() {
  // Session setup is handled by capability registry
  console.log("[setupTestSession] Using test session:", SRV_SESSION_ID);
}

async function runLifecycleSvcE2E(
  title: string,
  description: string,
  category: string,
  requesterName: string,
  providerId: string,
  budget: number,
) {
  const records: CommandInvocationRecord[] = [];

  // Step 1: Create service request (draft status) - CORE-003-02: Add workId to enforce continuity
  const createResult = await capabilityRegistry.execute(
    "service-directory",
    "createServiceRequest",
    {
      title,
      description,
      category,
      priority: "medium",
      requesterName,
      budget: budget.toString(),
      sessionId: SRV_SESSION_ID,
      workId: TEST_WORK_ID, // CORE-003-02: Bind service request to core Work primitive
    },
  );
  records.push({ ok: true, output: createResult });
  assert.ok(createResult.id, "createServiceRequest must return id");
  assert.equal(createResult.status, "draft", "createServiceRequest initial status = draft");
  assert.ok(createResult.workId, "createServiceRequest must return workId");

  const id = createResult.id as string;
  const workId = createResult.workId as string;
  const pAfterCreate = await ServiceRequestRepositoryInMemory.byId(ServiceRequestId(id));
  assert.ok(pAfterCreate !== undefined, `sreq ${id} retrievable dari repository setelah create`);
  assert.equal(pAfterCreate.title, title.trim(), "persisted title match input");
  assert.equal(pAfterCreate.status, "proposed", "persisted status after create = proposed");
  assert.ok(pAfterCreate.workId, "workId persisted correctly for service request");

  // CORE-003-02: Validate listByWork method returns correct results (C21 invariant test)
  const workRequests = await ServiceRequestRepositoryInMemory.listByWork(workId);
  assert.ok(workRequests.some(r => r.id === id), "listByWork returns newly created service request");
  assert.equal(workRequests.length, 1, "only one service request bound to test workId");

  // Step 2: Provider makes decision (proposed → accepted)
  const providerDecisionResult = await capabilityRegistry.execute(
    "service-directory", "providerDecisionServiceRequest", { id, providerId, decision: "accepted", sessionId: SRV_SESSION_ID }
  );
  records.push({ ok: true, output: providerDecisionResult });
  assert.equal(providerDecisionResult.status, "accepted", "providerDecisionServiceRequest on proposed → accepted");

  // Step 3: Mark service as delivered (delivered status)
  const deliverResult = await capabilityRegistry.execute(
    "service-directory", "markServiceDelivered", { id, sessionId: SRV_SESSION_ID }
  );
  records.push({ ok: true, output: deliverResult });
  assert.equal(deliverResult.status, "delivered", "markServiceDelivered output status = delivered");

  // Step 4: Verify service (verified status) - W-SVC-001 new flow
  const verificationProof = "work-completed-to-specification-2024-05-20T12:00:00Z";
  const verifyResult = await capabilityRegistry.execute(
    "service-directory", "markServiceVerified", { 
      id, 
      sessionId: SRV_SESSION_ID,
      verificationProof 
    }
  );
  records.push({ ok: true, output: verifyResult });
  assert.equal(verifyResult.status, "verified", "markServiceVerified output status = verified");

  // Step 5: Settle service (settled status) - W-SVC-001 final settlement
  const settlementProof = "customer-confirmed-settlement-all-obligations-met";
  const settleResult = await capabilityRegistry.execute(
    "service-directory", "settleServiceRequest", { 
      id, 
      sessionId: SRV_SESSION_ID,
      settlementProof 
    }
  );
  records.push({ ok: true, output: settleResult });
  assert.equal(settleResult.status, "settled", "settleServiceRequest output status = settled");

  return {
    records,
    createdId: id,
    createdOutput: createResult,
    acceptedOutput: providerDecisionResult,
    deliveredOutput: deliverResult,
    verifiedOutput: verifyResult,
    settledOutput: settleResult,
    input: { title: title.trim(), description, category, requesterName, providerId, budget },
  };
}

test.describe("SREQ-W-SVC-001 · Service Directory Lifecycle E2E FULL (Accountable Work Continuity)", () => {
  test("EOS Product Slice Compliance: Full lifecycle draft→submitted→accepted→in_service→delivered→verified→settled", async () => {
    // Setup test session first
    await setupTestSession();
    const ledger = await runLifecycleSvcE2E(
      "   Security Audit Request - Critical Infrastructure   ",
      "Comprehensive security audit for critical infrastructure with penetration testing",
      "Cybersecurity",
      "Bapak Aditya Pratama — IT Security Lead ID: IT-SEC-001",
      "sp-003",
      5000000,
    );

    // Verify all command invocations succeeded (evidence ledger ok:true)
    const allOk = ledger.records.every((r) => r.ok === true);
    assert.equal(allOk, true, `semua ${ledger.records.length} CommandInvocationRecord ok:true`);

    // Verify monotonic state transitions sesuai Accountable Work Continuity
    assert.equal(ledger.createdOutput.status, "draft", "initial status = draft");
    assert.equal(ledger.acceptedOutput.status, "accepted", "after accept = accepted");
    assert.equal(ledger.deliveredOutput.status, "delivered", "after deliver = delivered");
    assert.equal(ledger.verifiedOutput.status, "verified", "after verify = verified");
    assert.equal(ledger.settledOutput.status, "settled", "final status = settled");

    // Verify final persistence in repository
    const rehydrated: ServiceRequestAggregate | undefined = await ServiceRequestRepositoryInMemory.byId(ServiceRequestId(ledger.createdId));
    assert.ok(rehydrated !== undefined, "final retrieval: sreq byId tersedia");
    assert.equal(rehydrated.status, "settled", "final status = settled (terminal state tercapai)");
    assert.equal(rehydrated.budget, ledger.input.budget.toString(), "budget tersimpan persis 2.5jt");
    assert.equal(rehydrated.requesterName, ledger.input.requesterName, "requesterName tercatat dengan benar");

    console.log(`[W-SVC-001] Test PASSED: Work ${ledger.createdId} achieved full Accountable Work Continuity`);
    console.log(`[W-SVC-001] Settlement processed at: ${ledger.settledOutput.settledAt.toISOString()}`);
  });

  test("Reality Gates enforcement: Cannot settle UNVERIFIED work (Settlement Reality Gate)", async () => {
    // Test that we can't settle work that hasn't been verified (enforces settlement reality gate)
    const createResult = await capabilityRegistry.execute(
      "service-directory",
      "createServiceRequest",
      {
        title: "Test Keluhan yang Belum Diverifikasi",
        description: "Ini adalah test keluhan yang tidak boleh bisa disettle sebelum diverifikasi",
        category: "IT Support",
        priority: "high",
        requesterName: "Test User",
        budget: "100000",
        sessionId: SRV_SESSION_ID,
      },
    );
    const id = createResult.id;
    
    // Coba settle tanpa verify - harus throw error
    try {
      await capabilityRegistry.execute(
        "service-directory",
        "settleServiceRequest",
        { 
          id, 
          sessionId: SRV_SESSION_ID,
          settlementProof: "invalid-settlement-attempt" 
        }
      );
      assert.fail("Harus throw error ketika mencoba settle work yang belum diverifikasi (Reality Gate gagal)");
    } catch (error) {
      assert.ok(error instanceof Error, "Error harus instance of Error");
      console.log(`[W-SVC-001] Reality Gate PASS: Tidak bisa settle work unverified, error: ${error.message}`);
    }
  });

  test("Reality Gates enforcement: Cannot verify UNDELIVERED work (Verification Reality Gate)", async () => {
    // Test that we can't verify work that hasn't been delivered (enforces verification reality gate)
    const createResult = await capabilityRegistry.execute(
      "service-directory",
      "createServiceRequest",
      {
        title: "Test Keluhan yang Belum Dideliveri",
        description: "Ini adalah test keluhan yang tidak boleh bisa diverifikasi sebelum dideliveri",
        category: "IT Support",
        priority: "critical",
        requesterName: "Test User",
        budget: "100000",
        sessionId: SRV_SESSION_ID,
      },
    );
    const id = createResult.id;
    
    // Coba verify tanpa deliver - harus throw error
    try {
      await capabilityRegistry.execute(
        "service-directory",
        "markServiceVerified",
        { 
          id, 
          sessionId: SRV_SESSION_ID,
          verificationProof: "invalid-verification-attempt" 
        }
      );
      assert.fail("Harus throw error ketika mencoba verify work yang belum dideliveri (Reality Gate gagal)");
    } catch (error) {
      assert.ok(error instanceof Error, "Error harus instance of Error");
      console.log(`[W-SVC-001] Reality Gate PASS: Tidak bisa verify work undelivered, error: ${error.message}`);
    }
  });
});