import { describe, it, expect } from "vitest";
import { commerceObservabilityService } from "../implementation/utils/commerce-observability.utils.js";
import { recordRuntimeInvocation } from "@repo/core-runtime";

describe("Commerce Observability Integration", () => {
  it("should create and end transaction spans without errors", () => {
    const transactionId = "test-transaction-001";
    
    const spanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "connector-ingestion",
      undefined,
      { channel: "shopee", orderId: "SHP-12345" }
    );
    
    expect(spanId).toBeDefined();
    expect(typeof spanId).toBe("string");
    
    const activeSpans = commerceObservabilityService.getActiveSpans();
    expect(activeSpans).toHaveLength(1);
    expect(activeSpans[0]?.transactionId).toBe(transactionId);
    expect(activeSpans[0]?.stage).toBe("connector-ingestion");
    
    commerceObservabilityService.endTransactionSpan(spanId, "ok");
    
    const activeSpansAfter = commerceObservabilityService.getActiveSpans();
    expect(activeSpansAfter).toHaveLength(0);
  });

  it("should record transaction metrics without errors", () => {
    const transactionId = "test-transaction-002";
    
    expect(() => {
      commerceObservabilityService.recordTransactionMetric(
        transactionId,
        "gmv",
        100000,
        "IDR",
        { category: "electronics" }
      );
    }).not.toThrow();
  });

  it("should record transaction stages without errors", () => {
    const transactionId = "test-transaction-003";
    
    expect(() => {
      commerceObservabilityService.recordTransactionStage(
        transactionId,
        "external-id-resolution",
        true,
        { externalId: "SHP-12345" },
        { internalId: "INT-67890", resolved: true }
      );
    }).not.toThrow();
  });

  it("should support nested transaction spans", () => {
    const transactionId = "test-transaction-004";
    
    const parentSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "transaction-journey",
      undefined,
      { totalStages: 8 }
    );
    
    const childSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "order-execution",
      parentSpanId,
      { orderValue: 100000 }
    );
    
    const activeSpans = commerceObservabilityService.getActiveSpans();
    expect(activeSpans).toHaveLength(2);
    
    commerceObservabilityService.endTransactionSpan(childSpanId, "ok");
    commerceObservabilityService.endTransactionSpan(parentSpanId, "ok");
    
    expect(commerceObservabilityService.getActiveSpans()).toHaveLength(0);
  });
});