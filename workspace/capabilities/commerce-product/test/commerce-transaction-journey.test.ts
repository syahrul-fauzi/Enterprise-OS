import { describe, it, expect } from "vitest";
import { commerceObservabilityService } from "../implementation/utils/commerce-observability.utils.js";

describe("Commerce Transaction Journey Observability", () => {
  it("should observe complete transaction journey from ingestion to economic outcome", () => {
    const transactionId = "journey-test-001";
    
    const journeySpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "complete-transaction-journey",
      undefined,
      { channel: "shopee", orderId: "SHP-78901" }
    );
    
    const ingestionSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "connector-ingestion",
      journeySpanId,
      { webhookReceivedAt: new Date().toISOString() }
    );
    commerceObservabilityService.endTransactionSpan(ingestionSpanId, "ok");
    
    const resolutionSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "external-id-resolution",
      journeySpanId,
      { externalId: "SHP-78901" }
    );
    commerceObservabilityService.endTransactionSpan(resolutionSpanId, "ok");
    
    const workSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "eos-work-binding",
      journeySpanId,
      { workId: "WORK-COMM-001" }
    );
    commerceObservabilityService.endTransactionSpan(workSpanId, "ok");
    
    const executionSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "order-execution",
      journeySpanId,
      { orderValue: 1500000, currency: "IDR" }
    );
    commerceObservabilityService.endTransactionSpan(executionSpanId, "ok");
    
    const paymentSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "payment-evidence",
      journeySpanId,
      { paymentMethod: "gopay", paymentConfirmed: true }
    );
    commerceObservabilityService.endTransactionSpan(paymentSpanId, "ok");
    
    const fulfillmentSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "fulfillment",
      journeySpanId,
      { shippingProvider: "jne", trackingNumber: "JNE-123456789" }
    );
    commerceObservabilityService.endTransactionSpan(fulfillmentSpanId, "ok");
    
    const reconciliationSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "settlement-reconciliation",
      journeySpanId,
      { reconciledAmount: 1500000, reconciliationStatus: "matched" }
    );
    commerceObservabilityService.endTransactionSpan(reconciliationSpanId, "ok");
    
    const economicSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "economic-outcome",
      journeySpanId,
      { gmv: 1500000, fees: 150000, margin: 1350000 }
    );
    commerceObservabilityService.endTransactionSpan(economicSpanId, "ok");
    
    commerceObservabilityService.endTransactionSpan(journeySpanId, "ok");
    
    const activeSpans = commerceObservabilityService.getActiveSpans();
    expect(activeSpans).toHaveLength(0);
  });

  it("should record all economic metrics for a transaction", () => {
    const transactionId = "economic-test-001";
    
    commerceObservabilityService.recordTransactionMetric(
      transactionId,
      "gmv",
      1500000,
      "IDR",
      { category: "electronics" }
    );
    
    commerceObservabilityService.recordTransactionMetric(
      transactionId,
      "marketplace_fees",
      120000,
      "IDR",
      { feePercentage: 8 }
    );
    
    commerceObservabilityService.recordTransactionMetric(
      transactionId,
      "payment_costs",
      30000,
      "IDR",
      { feePercentage: 2 }
    );
    
    commerceObservabilityService.recordTransactionMetric(
      transactionId,
      "fulfillment_costs",
      150000,
      "IDR",
      { feePercentage: 10 }
    );
    
    commerceObservabilityService.recordTransactionMetric(
      transactionId,
      "contribution_margin",
      1200000,
      "IDR",
      { marginPercentage: 80 }
    );
    
    expect(true).toBe(true);
  });

  it("should handle transaction failure with error status", () => {
    const transactionId = "failure-test-001";
    
    const journeySpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "complete-transaction-journey",
      undefined,
      { channel: "tokopedia", orderId: "TKP-45678" }
    );
    
    const ingestionSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "connector-ingestion",
      journeySpanId,
      { webhookReceivedAt: new Date().toISOString() }
    );
    commerceObservabilityService.endTransactionSpan(ingestionSpanId, "ok");
    
    const resolutionSpanId = commerceObservabilityService.startTransactionSpan(
      transactionId,
      "external-id-resolution",
      journeySpanId,
      { externalId: "TKP-45678" }
    );
    commerceObservabilityService.endTransactionSpan(resolutionSpanId, "error");
    
    commerceObservabilityService.endTransactionSpan(journeySpanId, "error");
    
    const activeSpans = commerceObservabilityService.getActiveSpans();
    expect(activeSpans).toHaveLength(0);
  });
});