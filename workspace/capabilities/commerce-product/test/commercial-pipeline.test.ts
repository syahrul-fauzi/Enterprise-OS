// @ts-nocheck
import assert from "node:assert/strict";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.ts";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.js";
import { SessionId } from "@repo/contracts-core";

async function runCommercialPipelineTest() {
  console.log("[COMMSME L4 TEST] Starting commercial pipeline integration test...");
  
  const session = await SessionRepositoryInMemory.create({
    id: SessionId("session-test-l4-001"),
    tenantId: "test-tenant",
    workspaceId: "test-workspace",
    actorId: "test-actor",
    actorLabel: "Test User",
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
  
  console.log("[COMMSME L4 TEST] Test 1: pipeline.initiate creates new pipeline in lead status");
  const initiateResult = await commercialPipelineCommands["pipeline.initiate"]({
    demandId: "demand-test-l4-001",
    customerId: "customer-test-001"
  }, context);
  assert.ok(initiateResult.pipeline.id);
  assert.strictEqual(initiateResult.pipeline.status, "lead");
  assert.strictEqual(initiateResult.pipeline.demandId, "demand-test-l4-001");
  assert.ok(initiateResult.workId.startsWith("pipeline-"));
  console.log("[COMMSME L4 TEST] ✅ pipeline.initiate passed");

  console.log("[COMMSME L4 TEST] Test 2: pipeline.match transitions to matched status");
  const matchResult = await commercialPipelineCommands["pipeline.match"]({
    pipelineId: initiateResult.pipeline.id,
    matchedProviders: [
      { id: "provider-001", name: "Provider A", capabilityMatch: 0.9 },
      { id: "provider-002", name: "Provider B", capabilityMatch: 0.85 }
    ],
    urgency: "high"
  }, context);
  assert.strictEqual(matchResult.pipeline.status, "matched");
  assert.ok(matchResult.pipeline.matchScore > 0);
  assert.ok(matchResult.pipeline.matchedProviders.length === 2);
  assert.ok(matchResult.pipeline.timeline.length >= 2);
  console.log("[COMMSME L4 TEST] ✅ pipeline.match passed");

  console.log("[COMMSME L4 TEST] Test 3: pipeline.generateProposal transitions to proposed status");
  const proposalResult = await commercialPipelineCommands["pipeline.generateProposal"]({
    pipelineId: initiateResult.pipeline.id,
    offerId: "offer-test-001",
    providerId: "provider-001",
    totalPrice: 18000000,
    leadTimeDays: 14,
    terms: "Payment terms: 50% upfront, 50% on delivery"
  }, context);
  assert.strictEqual(proposalResult.pipeline.status, "proposed");
  assert.ok(proposalResult.proposal.id);
  assert.strictEqual(proposalResult.proposal.totalPrice, 18000000);
  assert.strictEqual(proposalResult.proposal.leadTimeDays, 14);
  assert.ok(proposalResult.pipeline.timeline.length >= 3);
  console.log("[COMMSME L4 TEST] ✅ pipeline.generateProposal passed");

  console.log("[COMMSME L4 TEST] Test 4: pipeline.accept transitions to accepted status");
  const acceptResult = await commercialPipelineCommands["pipeline.accept"]({
    pipelineId: initiateResult.pipeline.id,
    reason: "Customer approved proposal"
  }, context);
  assert.strictEqual(acceptResult.pipeline.status, "accepted");
  assert.ok(acceptResult.pipeline.timeline.length >= 4);
  console.log("[COMMSME L4 TEST] ✅ pipeline.accept passed");

  console.log("[COMMSME L4 TEST] Test 5: pipeline.reject transitions to rejected status");
  const initiateRejectResult = await commercialPipelineCommands["pipeline.initiate"]({
    demandId: "demand-test-l4-reject-001",
    customerId: "customer-test-reject-001"
  }, context);
  const matchRejectResult = await commercialPipelineCommands["pipeline.match"]({
    pipelineId: initiateRejectResult.pipeline.id,
    matchedProviders: [{ id: "provider-reject-001", name: "Provider Reject Test", capabilityMatch: 0.8 }],
    urgency: "medium"
  }, context);
  const proposalRejectResult = await commercialPipelineCommands["pipeline.generateProposal"]({
    pipelineId: initiateRejectResult.pipeline.id,
    offerId: "offer-test-reject-001",
    providerId: "provider-reject-001",
    totalPrice: 30000000,
    leadTimeDays: 20,
    terms: "Test terms for reject"
  }, context);
  const rejectResult = await commercialPipelineCommands["pipeline.reject"]({
    pipelineId: initiateRejectResult.pipeline.id,
    reason: "Customer found alternative pricing"
  }, context);
  assert.strictEqual(rejectResult.pipeline.status, "rejected");
  assert.strictEqual(rejectResult.pipeline.rejectionReason, "Customer found alternative pricing");
  assert.ok(rejectResult.pipeline.timeline.length >= 4);
  console.log("[COMMSME L4 TEST] ✅ pipeline.reject passed");

  console.log("[COMMSME L4 TEST] Test 6: pipeline.list returns all pipelines");
  const listResult = await commercialPipelineCommands["pipeline.list"]({}, context);
  assert.ok(listResult.count >= 2);
  assert.ok(listResult.pipelines.length >= 2);
  assert.ok(listResult.pipelines.some(p => p.status === "accepted"));
  assert.ok(listResult.pipelines.some(p => p.status === "rejected"));
  console.log("[COMMSME L4 TEST] ✅ pipeline.list passed");

  console.log("[COMMSME L4 TEST] ✅ All tests passed! Commercial pipeline full state machine working");
}

runCommercialPipelineTest().catch(err => {
  console.error("[COMMSME L4 TEST] ❌ Test failed:", err);
  process.exit(1);
});