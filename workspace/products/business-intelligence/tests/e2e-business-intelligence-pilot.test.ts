import { describe, it, expect } from "vitest";
import { BUSINESS_INTELLIGENCE_WORKFLOW } from "../runtime/workflow-definition.js";
import { provideBusinessIntelligenceContext } from "../runtime/product-context-provider.js";

describe("Business Intelligence Pilot - UMKM Batik Jaya", () => {
  it("should provide valid product context", () => {
    const context = provideBusinessIntelligenceContext();
    expect(context.productId).toBe("business-intelligence");
    expect(context.displayName).toBe("Business Intelligence & Strategy Domain");
    expect(context.features.businessIntelligence).toBe(true);
  });

  it("should have valid workflow definition", () => {
    expect(BUSINESS_INTELLIGENCE_WORKFLOW).toBeDefined();
    expect(BUSINESS_INTELLIGENCE_WORKFLOW.id).toBe("business-intelligence-universal-execution");
    expect(BUSINESS_INTELLIGENCE_WORKFLOW.steps).toHaveLength(6);
  });

  it("should include all required boundary definitions", () => {
    expect(BUSINESS_INTELLIGENCE_WORKFLOW.identityBoundary).toBeDefined();
    expect(BUSINESS_INTELLIGENCE_WORKFLOW.semanticBoundary).toBeDefined();
    expect(BUSINESS_INTELLIGENCE_WORKFLOW.authorityBoundary).toBeDefined();
    expect(BUSINESS_INTELLIGENCE_WORKFLOW.executionBoundary).toBeDefined();
    expect(BUSINESS_INTELLIGENCE_WORKFLOW.presentationBoundary).toBeDefined();
  });

  it("should use existing capabilities without new primitives", () => {
    const requiredCapabilities = BUSINESS_INTELLIGENCE_WORKFLOW.authorityBoundary.requiredCapabilities;
    expect(requiredCapabilities).toContain("state-intelligence.observe");
    expect(requiredCapabilities).toContain("observability.monitor");
    expect(requiredCapabilities).toContain("evidence-registry.record");
    expect(requiredCapabilities).toContain("strategy-agent.analyze");
  });
});