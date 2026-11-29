import { recordRuntimeInvocation } from "@repo/core-runtime";
import { randomUUID } from "crypto";
import { getNow } from "@repo/core-kernel/time/time.provider.js";

export interface CommerceTransactionTraceSpan {
  readonly spanId: string;
  readonly parentSpanId?: string;
  readonly transactionId: string;
  readonly stage: string;
  readonly status: "ok" | "warning" | "error";
  readonly startTime: string;
  readonly endTime?: string;
  readonly attributes: Record<string, unknown>;
}

export class CommerceObservabilityService {
  private readonly activeSpans: Map<string, CommerceTransactionTraceSpan> = new Map();

  public startTransactionSpan(
    transactionId: string,
    stage: string,
    parentSpanId?: string,
    attributes: Record<string, unknown> = {}
  ): string {
    const spanId = randomUUID();
    const span: CommerceTransactionTraceSpan = {
      spanId,
      parentSpanId,
      transactionId,
      stage,
      status: "ok",
      startTime: getNow().toISOString(),
      attributes,
    };
    this.activeSpans.set(spanId, span);
    
    recordRuntimeInvocation({
      capabilityId: "commerce-product",
      operationId: `transaction.${stage}.start`,
      sourceRef: "CommerceObservabilityService.startTransactionSpan",
      success: true,
      input: { transactionId, stage, parentSpanId, attributes },
      result: { spanId, startTime: span.startTime },
      transactionId,
      spanId,
    });
    
    return spanId;
  }

  public endTransactionSpan(spanId: string, status: "ok" | "warning" | "error" = "ok"): void {
    const span = this.activeSpans.get(spanId);
    if (span) {
      const updatedSpan = {
        ...span,
        endTime: getNow().toISOString(),
        status,
      };
      this.activeSpans.set(spanId, updatedSpan);
      
      recordRuntimeInvocation({
        capabilityId: "commerce-product",
        operationId: `transaction.${span.stage}.end`,
        sourceRef: "CommerceObservabilityService.endTransactionSpan",
        success: status === "ok",
        input: { spanId, status },
        result: { endTime: updatedSpan.endTime, durationMs: new Date(updatedSpan.endTime).getTime() - new Date(span.startTime).getTime() },
        transactionId: span.transactionId,
        spanId,
      });
      
      this.activeSpans.delete(spanId);
    }
  }

  public recordTransactionMetric(
    transactionId: string,
    metricName: string,
    value: number,
    unit: string,
    attributes: Record<string, unknown> = {}
  ): void {
    recordRuntimeInvocation({
      capabilityId: "commerce-product",
      operationId: "transaction.metric.record",
      sourceRef: "CommerceObservabilityService.recordTransactionMetric",
      success: true,
      input: { transactionId, metricName, value, unit, attributes },
      result: { timestamp: getNow().toISOString() },
      transactionId,
    });
  }

  public recordTransactionStage(
    transactionId: string,
    stage: string,
    success: boolean,
    input: Record<string, unknown>,
    result: Record<string, unknown>
  ): void {
    recordRuntimeInvocation({
      capabilityId: "commerce-product",
      operationId: `transaction.stage.${stage}`,
      sourceRef: "CommerceObservabilityService.recordTransactionStage",
      success,
      input,
      result,
      transactionId,
    });
  }

  public recordEconomicMetrics(
    transactionId: string,
    metrics: {
      gmv?: number;
      marketplaceFees?: number;
      paymentCosts?: number;
      fulfillmentCosts?: number;
      otherVariableCosts?: number;
      contributionMargin?: number;
      reconciliationStatus?: "pending" | "matched" | "mismatched";
    },
    attributes: Record<string, unknown> = {}
  ): void {
    recordRuntimeInvocation({
      capabilityId: "commerce-product",
      operationId: "transaction.economic.metrics",
      sourceRef: "CommerceObservabilityService.recordEconomicMetrics",
      success: true,
      input: { transactionId, metrics, attributes },
      result: { timestamp: getNow().toISOString() },
      transactionId,
    });
  }

  public recordReconciliationResult(
    transactionId: string,
    reconciledAmount: number,
    expectedAmount: number,
    status: "matched" | "mismatched" | "partial",
    discrepancy?: number,
    attributes: Record<string, unknown> = {}
  ): void {
    recordRuntimeInvocation({
      capabilityId: "commerce-product",
      operationId: "transaction.reconciliation.result",
      sourceRef: "CommerceObservabilityService.recordReconciliationResult",
      success: status === "matched",
      input: { transactionId, reconciledAmount, expectedAmount, status, discrepancy, attributes },
      result: { timestamp: getNow().toISOString() },
      transactionId,
    });
  }

  public getActiveSpans(): CommerceTransactionTraceSpan[] {
    return Array.from(this.activeSpans.values());
  }
}

export const commerceObservabilityService = new CommerceObservabilityService();