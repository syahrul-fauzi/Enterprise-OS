import { describe, it, expect } from "vitest";
import { observabilityService } from "../implementation/services/observability.service.js";

describe("Observability Distributed Trace Completeness", () => {
  it("should maintain trace hierarchy across product boundaries", () => {
    const rootSpanId = observabilityService.startTrace("cross-product-execution", "workflow", { workId: "test-work-123" });
    
    const servicesIdSpanId = observabilityService.startTrace("services-id-identity-verification", "capability", { parentId: rootSpanId, product: "services-id" });
    observabilityService.endTrace(servicesIdSpanId, "ok");
    
    const digitalOpsSpanId = observabilityService.startTrace("digital-operations-compliance-submit", "capability", { parentId: rootSpanId, product: "digital-operations" });
    observabilityService.endTrace(digitalOpsSpanId, "ok");
    
    const lawyersHubSpanId = observabilityService.startTrace("lawyershub-compliance-analysis", "capability", { parentId: rootSpanId, product: "lawyershub" });
    observabilityService.endTrace(lawyersHubSpanId, "ok");
    
    const ilcSpanId = observabilityService.startTrace("ilc-legal-validation", "capability", { parentId: rootSpanId, product: "ilc" });
    observabilityService.endTrace(ilcSpanId, "ok");
    
    observabilityService.endTrace(rootSpanId, "ok");
    
    const traces = observabilityService.getTraces();
    const rootSpan = traces.find(span => span.id === rootSpanId);
    
    expect(rootSpan).toBeDefined();
    expect(rootSpan?.attributes?.workId).toBe("test-work-123");
    
    const childSpans = traces.filter(span => span.attributes?.parentId === rootSpanId);
    expect(childSpans.length).toBe(4);
  });

  it("should reconstruct one Work across four products", () => {
    const workId = "reconstruct-test-work-456";
    const rootSpanId = observabilityService.startTrace("integrated-cross-product-execution", "workflow", { workId });
    
    const productSpans = [
      { name: "services-id-verify-identity", product: "services-id" },
      { name: "digital-operations-submit-compliance", product: "digital-operations" },
      { name: "lawyershub-analyze-requirements", product: "lawyershub" },
      { name: "ilc-validate-legal", product: "ilc" }
    ];
    
    productSpans.forEach(span => {
      const spanId = observabilityService.startTrace(span.name, "capability", { parentId: rootSpanId, product: span.product, workId });
      observabilityService.endTrace(spanId, "ok");
    });
    
    observabilityService.endTrace(rootSpanId, "ok");
    
    const traces = observabilityService.getTraces();
    const workTraces = traces.filter(span => span.attributes?.workId === workId);
    
    expect(workTraces.length).toBeGreaterThanOrEqual(5);
    expect(workTraces.filter(span => span.attributes?.product === "services-id").length).toBeGreaterThanOrEqual(1);
    expect(workTraces.filter(span => span.attributes?.product === "digital-operations").length).toBeGreaterThanOrEqual(1);
    expect(workTraces.filter(span => span.attributes?.product === "lawyershub").length).toBeGreaterThanOrEqual(1);
    expect(workTraces.filter(span => span.attributes?.product === "ilc").length).toBeGreaterThanOrEqual(1);
  });

  it("should detect partial failure in execution chain", () => {
    const workId = "partial-failure-test-work-789";
    const rootSpanId = observabilityService.startTrace("cross-product-execution-with-failure", "workflow", { workId });
    
    const servicesIdSpanId = observabilityService.startTrace("services-id-verify-identity", "capability", { parentId: rootSpanId, product: "services-id", workId });
    observabilityService.endTrace(servicesIdSpanId, "ok");
    
    const digitalOpsSpanId = observabilityService.startTrace("digital-operations-submit-compliance", "capability", { parentId: rootSpanId, product: "digital-operations", workId });
    observabilityService.endTrace(digitalOpsSpanId, "error");
    
    observabilityService.endTrace(rootSpanId, "error");
    
    const traces = observabilityService.getTraces();
    const failedSpans = traces.filter(span => span.status === "error");
    
    expect(failedSpans.length).toBeGreaterThanOrEqual(2);
    expect(failedSpans.some(span => span.attributes?.product === "digital-operations")).toBe(true);
  });

  it("should maintain evidence linkage across all execution stages", () => {
    const workId = "evidence-linkage-test-work-012";
    const rootSpanId = observabilityService.startTrace("evidence-linked-execution", "workflow", { workId, evidenceId: "evidence-12345" });
    
    const dispatchSpanId = observabilityService.startTrace("dispatch-cross-product-request", "evidence", { parentId: rootSpanId, workId, evidenceType: "dispatch" });
    observabilityService.endTrace(dispatchSpanId, "ok");
    
    const authorizationSpanId = observabilityService.startTrace("verify-authorization-boundary", "evidence", { parentId: rootSpanId, workId, evidenceType: "authorization" });
    observabilityService.endTrace(authorizationSpanId, "ok");
    
    const executionSpanId = observabilityService.startTrace("execute-cross-product-workflow", "workflow", { parentId: rootSpanId, workId, evidenceType: "execution" });
    observabilityService.endTrace(executionSpanId, "ok");
    
    observabilityService.endTrace(rootSpanId, "ok");
    
    const traces = observabilityService.getTraces();
    const evidenceSpans = traces.filter(span => span.attributes?.workId === workId && span.attributes?.evidenceType);
    
    expect(evidenceSpans.length).toBeGreaterThanOrEqual(3);
  });
});