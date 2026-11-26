// @ts-nocheck
import assert from "node:assert/strict";
import test from "node:test";
import { knowledgeGraphService } from "../implementation/services/knowledge-graph.service.js";

test("knowledge graph generates business intelligence insights", () => {
  const result = knowledgeGraphService.generateInsights("Show me business insights");
  
  // Verify insights are returned
  assert.ok(result.insights.length > 0, "Should return at least one insight");
  
  // Verify each insight has required fields
  result.insights.forEach(insight => {
    assert.ok(insight.type, "Insight should have a type");
    assert.ok(insight.description, "Insight should have a description");
    assert.ok(Array.isArray(insight.evidence), "Insight should have evidence array");
  });
  
  // Verify entity distribution insight exists
  const entityDistributionInsight = result.insights.find(insight => insight.type === "entity-distribution");
  assert.ok(entityDistributionInsight, "Should include entity distribution insight");
  assert.ok(entityDistributionInsight.description.includes("nodes"), "Entity distribution should mention node count");
});

test("knowledge graph insights include product ecosystem information", () => {
  const result = knowledgeGraphService.generateInsights("Show product ecosystem");
  
  // Verify product ecosystem insight exists if products are present
  const productEcosystemInsight = result.insights.find(insight => insight.type === "product-ecosystem");
  if (productEcosystemInsight) {
    assert.ok(productEcosystemInsight.description.includes("active products"), "Product ecosystem insight should mention active products");
    assert.ok(productEcosystemInsight.evidence.length > 0, "Product ecosystem insight should have evidence");
  }
});

test("knowledge graph insights include requirement coverage information", () => {
  const result = knowledgeGraphService.generateInsights("Show requirement coverage");
  
  // Verify requirement coverage insight exists if requirements are present
  const requirementCoverageInsight = result.insights.find(insight => insight.type === "requirement-coverage");
  if (requirementCoverageInsight) {
    assert.ok(requirementCoverageInsight.description.includes("requirements are completed"), "Requirement coverage insight should mention completion status");
    assert.ok(requirementCoverageInsight.evidence.length >= 2, "Requirement coverage insight should have completion and total evidence");
  }
});