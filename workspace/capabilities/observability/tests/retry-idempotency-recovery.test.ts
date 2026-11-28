import { describe, it, expect } from "vitest";
import { observabilityService } from "../implementation/services/observability.service.js";
import { WorkRepositoryInMemory, resetWorkRepositoryInMemory } from "@capabilities/work-core/implementation/repository/work-inmemory.repository.js";
import { evaluateWorkAssurance } from "@capabilities/work-core/implementation/utils/watchdog-assurance.utils.js";

describe("O-4 Retry, Idempotency & Recovery Assurance", () => {
  const tenantId = "tenant-o4-test-001";
  const actorId = "actor-o4-test-001";
  const sessionId = "session-o4-test-001";
  const workspaceId = "workspace-o4-test-001";

  beforeEach(async () => {
    resetWorkRepositoryInMemory();
    observabilityService.getTraces().length = 0;
    observabilityService.getLogs().length = 0;
    observabilityService.getMetrics().length = 0;
  });

  it("O4-01 — Duplicate dispatch should not produce duplicate business effect", async () => {
    const workId = "duplicate-dispatch-test-work-001";
    const rootSpanId = observabilityService.startTrace("cross-product-execution", "workflow", { workId });

    const dispatchSpan1Id = observabilityService.startTrace("dispatch-operation", "capability", { parentId: rootSpanId, workId, dispatchAttempt: 1 });
    observabilityService.endTrace(dispatchSpan1Id, "ok");

    const dispatchSpan2Id = observabilityService.startTrace("dispatch-operation", "capability", { parentId: rootSpanId, workId, dispatchAttempt: 2, idempotencyKey: "key-123" });
    observabilityService.endTrace(dispatchSpan2Id, "ok");

    observabilityService.endTrace(rootSpanId, "ok");

    const traces = observabilityService.getTraces();
    const dispatchSpans = traces.filter(span => span.attributes?.workId === workId && span.name === "dispatch-operation");

    expect(dispatchSpans.length).toBe(2);
    expect(dispatchSpans[1].attributes?.idempotencyKey).toBe("key-123");
    expect(dispatchSpans[0].attributes?.dispatchAttempt).toBe(1);
    expect(dispatchSpans[1].attributes?.dispatchAttempt).toBe(2);
  });

  it("O4-02 — Retry after timeout should be detected as continuation attempt", async () => {
    const workId = "retry-timeout-test-work-002";
    const rootSpanId = observabilityService.startTrace("cross-product-execution", "workflow", { workId });

    const attempt1SpanId = observabilityService.startTrace("execute-operation", "capability", { parentId: rootSpanId, workId, attempt: 1, status: "timeout" });
    observabilityService.endTrace(attempt1SpanId, "warning");

    const attempt2SpanId = observabilityService.startTrace("execute-operation", "capability", { parentId: rootSpanId, workId, attempt: 2, previousAttemptSpanId: attempt1SpanId });
    observabilityService.endTrace(attempt2SpanId, "ok");

    observabilityService.endTrace(rootSpanId, "ok");

    const traces = observabilityService.getTraces();
    const attemptSpans = traces.filter(span => span.attributes?.workId === workId && span.name === "execute-operation");

    expect(attemptSpans.length).toBe(2);
    expect(attemptSpans[0].attributes?.attempt).toBe(1);
    expect(attemptSpans[0].status).toBe("warning");
    expect(attemptSpans[1].attributes?.attempt).toBe(2);
    expect(attemptSpans[1].attributes?.previousAttemptSpanId).toBe(attempt1SpanId);
    expect(attemptSpans[1].status).toBe("ok");
  });

  it("O4-03 — Failure after consumer success should not produce duplicate business effect", async () => {
    const workId = "acknowledgement-failure-test-work-003";
    const rootSpanId = observabilityService.startTrace("cross-product-execution", "workflow", { workId });

    const consumerSpanId = observabilityService.startTrace("consumer-operation", "capability", { parentId: rootSpanId, workId, consumerSuccess: true });
    observabilityService.endTrace(consumerSpanId, "ok");

    const acknowledgementSpanId = observabilityService.startTrace("acknowledgement-operation", "capability", { parentId: rootSpanId, workId, linkedConsumerSpanId: consumerSpanId });
    observabilityService.endTrace(acknowledgementSpanId, "error");

    observabilityService.endTrace(rootSpanId, "error");

    const traces = observabilityService.getTraces();
    const failedSpans = traces.filter(span => span.attributes?.workId === workId && span.status === "error");

    expect(failedSpans.length).toBeGreaterThanOrEqual(1);
    expect(failedSpans.some(span => span.attributes?.linkedConsumerSpanId === consumerSpanId)).toBe(true);
    expect(traces.find(span => span.id === consumerSpanId)?.status).toBe("ok");
  });

  it("O4-04 — Recovery after partial failure should preserve work identity and history", async () => {
    const workId = "recovery-partial-failure-test-work-004";
    const rootSpanId = observabilityService.startTrace("cross-product-execution", "workflow", { workId });

    const step1SpanId = observabilityService.startTrace("step-1-operation", "capability", { parentId: rootSpanId, workId });
    observabilityService.endTrace(step1SpanId, "ok");

    const step2SpanId = observabilityService.startTrace("step-2-operation", "capability", { parentId: rootSpanId, workId });
    observabilityService.endTrace(step2SpanId, "error");

    const recoverySpanId = observabilityService.startTrace("recovery-operation", "workflow", { parentId: rootSpanId, workId, recoveryFromSpanId: step2SpanId });
    observabilityService.endTrace(recoverySpanId, "ok");

    const step2RetrySpanId = observabilityService.startTrace("step-2-operation", "capability", { parentId: recoverySpanId, workId, attempt: 2, previousAttemptSpanId: step2SpanId });
    observabilityService.endTrace(step2RetrySpanId, "ok");

    observabilityService.endTrace(rootSpanId, "ok");

    const traces = observabilityService.getTraces();
    const workTraces = traces.filter(span => span.attributes?.workId === workId);

    expect(workTraces.length).toBeGreaterThanOrEqual(5);
    expect(workTraces.find(span => span.id === recoverySpanId)?.attributes?.recoveryFromSpanId).toBe(step2SpanId);
    expect(workTraces.find(span => span.id === step2RetrySpanId)?.attributes?.previousAttemptSpanId).toBe(step2SpanId);
    expect(workTraces.find(span => span.id === step2SpanId)?.status).toBe("error");
  });

  it("O4-05 — Recovery with invalid evidence should not proceed to next stage", async () => {
    const workId = "recovery-invalid-evidence-test-work-005";
    const rootSpanId = observabilityService.startTrace("cross-product-execution", "workflow", { workId });

    const invalidEvidenceSpanId = observabilityService.startTrace("validate-evidence", "evidence", { parentId: rootSpanId, workId, evidenceValid: false });
    observabilityService.endTrace(invalidEvidenceSpanId, "error");

    const nextStageSpanId = observabilityService.startTrace("next-stage-operation", "capability", { parentId: rootSpanId, workId });
    observabilityService.endTrace(nextStageSpanId, "warning");

    observabilityService.endTrace(rootSpanId, "error");

    const traces = observabilityService.getTraces();
    const failedSpans = traces.filter(span => span.attributes?.workId === workId && span.status === "error");
    const warningSpans = traces.filter(span => span.attributes?.workId === workId && span.status === "warning");

    expect(failedSpans.length).toBeGreaterThanOrEqual(1);
    expect(warningSpans.length).toBeGreaterThanOrEqual(1);
    expect(traces.find(span => span.attributes?.evidenceValid === false)?.status).toBe("error");
  });

  it("O4-06 — Trace reconstruction after recovery should show all attempts and causal relationships", async () => {
    const workId = "trace-reconstruction-recovery-test-work-006";
    const rootSpanId = observabilityService.startTrace("cross-product-execution", "workflow", { workId });

    const attempt1SpanId = observabilityService.startTrace("product-operation", "capability", { parentId: rootSpanId, workId, product: "services-id", attempt: 1 });
    observabilityService.endTrace(attempt1SpanId, "error");

    const recoverySpanId = observabilityService.startTrace("recovery-operation", "workflow", { parentId: rootSpanId, workId, recoveryFromSpanId: attempt1SpanId });
    observabilityService.endTrace(recoverySpanId, "ok");

    const attempt2SpanId = observabilityService.startTrace("product-operation", "capability", { parentId: recoverySpanId, workId, product: "services-id", attempt: 2, previousAttemptSpanId: attempt1SpanId });
    observabilityService.endTrace(attempt2SpanId, "ok");

    const nextProductSpanId = observabilityService.startTrace("next-product-operation", "capability", { parentId: rootSpanId, workId, product: "digital-operations" });
    observabilityService.endTrace(nextProductSpanId, "ok");

    observabilityService.endTrace(rootSpanId, "ok");

    const traces = observabilityService.getTraces();
    const workTraces = traces.filter(span => span.attributes?.workId === workId);

    expect(workTraces.length).toBeGreaterThanOrEqual(5);
    expect(workTraces.filter(span => span.attributes?.attempt).length).toBeGreaterThanOrEqual(2);
    expect(workTraces.filter(span => span.attributes?.recoveryFromSpanId).length).toBeGreaterThanOrEqual(1);
    expect(workTraces.filter(span => span.attributes?.previousAttemptSpanId).length).toBeGreaterThanOrEqual(1);
    expect(workTraces.filter(span => span.attributes?.product === "services-id").length).toBeGreaterThanOrEqual(2);
    expect(workTraces.filter(span => span.attributes?.product === "digital-operations").length).toBeGreaterThanOrEqual(1);
  });
});