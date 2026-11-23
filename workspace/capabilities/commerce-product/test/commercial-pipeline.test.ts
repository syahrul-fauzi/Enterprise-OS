import assert from "node:assert";
import { describe, it } from "node:test";
import { commercialPipelineCommands } from "../implementation/commands/commercial-pipeline.commands.js";

describe("L4 Commercial Pipeline — Lead to Proposal Flow", () => {
  const context = { tenantId: "test-tenant", userId: "test-user" };

  it("pipeline.initiate — creates new pipeline in lead status", async () => {
    const result = await commercialPipelineCommands["pipeline.initiate"]({
      demandId: "demand-test-l4-001",
      customerId: "customer-test-001"
    }, context);
    assert.ok(result.pipeline.id);
    assert.strictEqual(result.pipeline.status, "lead");
    assert.strictEqual(result.pipeline.demandId, "demand-test-l4-001");
    assert.ok(result.workId.startsWith("pipeline-"));
  });

  it("pipeline.match — transitions pipeline to matched status with provider scoring", async () => {
    const initiateResult = await commercialPipelineCommands["pipeline.initiate"]({
      demandId: "demand-test-l4-002",
      customerId: "customer-test-002"
    }, context);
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
  });

  it("pipeline.generateProposal — transitions pipeline to proposed status with proposal document", async () => {
    const initiateResult = await commercialPipelineCommands["pipeline.initiate"]({
      demandId: "demand-test-l4-003",
      customerId: "customer-test-003"
    }, context);
    const matchResult = await commercialPipelineCommands["pipeline.match"]({
      pipelineId: initiateResult.pipeline.id,
      matchedProviders: [{ id: "provider-003", name: "Provider C", capabilityMatch: 0.95 }],
      urgency: "medium"
    }, context);
    const proposalResult = await commercialPipelineCommands["pipeline.generateProposal"]({
      pipelineId: initiateResult.pipeline.id,
      offerId: "offer-test-001",
      providerId: "provider-003",
      totalPrice: 18000000,
      leadTimeDays: 14,
      terms: "Payment terms: 50% upfront, 50% on delivery"
    }, context);
    assert.strictEqual(proposalResult.pipeline.status, "proposed");
    assert.ok(proposalResult.proposal.id);
    assert.strictEqual(proposalResult.proposal.totalPrice, 18000000);
    assert.strictEqual(proposalResult.proposal.leadTimeDays, 14);
    assert.ok(proposalResult.pipeline.timeline.length >= 3);
  });

  it("pipeline.list — returns all pipelines with correct count", async () => {
    const listResult = await commercialPipelineCommands["pipeline.list"]({}, context);
    assert.ok(listResult.count >= 3);
    assert.ok(listResult.pipelines.length >= 3);
    assert.ok(listResult.pipelines.some(p => p.status === "lead"));
    assert.ok(listResult.pipelines.some(p => p.status === "matched"));
    assert.ok(listResult.pipelines.some(p => p.status === "proposed"));
  });
});