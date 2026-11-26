// @ts-nocheck
import { agentOrchestrationService } from "../../../agent-orchestration/implementation/services/agent-orchestration.service.js";
import { getNow } from "../../../../packages/core-kernel/timing/time-provider.js";
import { evidenceRegistryService } from "../../../evidence-registry/implementation/services/evidence-registry.service.js";
import type { SearchEvidenceRegistryOutput, EvidenceRecord } from "../../../evidence-registry/implementation/contracts/evidence-registry.contracts.js";
import { requirementService } from "../../../requirement-management/implementation/services/requirement.service.js";
import { workflowEngineService } from "../../../workflow-engine/implementation/services/workflow-engine.service.js";
import type { KnowledgeEdge, KnowledgeGraphSnapshot, KnowledgeNode } from "../contracts/index.js";
import type { TenantId } from "@capabilities/work-core";
import { recordRuntimeInvocation } from "../../../../packages/core/runtime/src/invocation-evidence.js";
import { randomUUID } from "crypto";
import fs from 'fs';
import path from 'path';
import yaml from 'yaml';

// Load official product portfolio from enterprise specifications
let productPortfolio: {
  products: readonly {
    readonly id: string;
    readonly status: string;
    readonly domain: string;
    readonly target: string;
    readonly role: string;
    readonly shared_capabilities: readonly string[];
  }[];
} = { products: [] };

try {
  const productPortfolioPath = path.resolve(__dirname, '../../../../enterprise/specifications/PRODUCT-PORTFOLIO.yaml');
  if (fs.existsSync(productPortfolioPath)) {
    productPortfolio = yaml.parse(fs.readFileSync(productPortfolioPath, 'utf8')) as typeof productPortfolio;
  } else {
    console.warn("[KnowledgeGraphService] PRODUCT-PORTFOLIO.yaml not found, using empty product portfolio");
  }
} catch (e) {
  console.warn("[KnowledgeGraphService] Failed to load product portfolio:", e);
}

// Conditionally import repository only when needed (avoids startup errors in test env)
let knowledgeGraphRepository: any = null;
async function getRepository() {
  if (!knowledgeGraphRepository && (process.env.POSTGRES_CONNECTION_STRING || process.env.DATABASE_URL)) {
    const { getKnowledgeGraphRepositoryPostgres } = await import("../repository/knowledge-graph.postgres.repository.js");
    knowledgeGraphRepository = getKnowledgeGraphRepositoryPostgres();
  }
  return knowledgeGraphRepository;
}

export class KnowledgeGraphService {
  private mutableNodes: Map<string, KnowledgeNode> = new Map();
  private mutableEdges: Map<string, KnowledgeEdge> = new Map();

  constructor() {
    // Initialize with sample data for demonstration
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Add sample product nodes
    productPortfolio.products.forEach(product => {
      this.addNode({
        id: product.id,
        type: "product",
        label: product.id,
        attributes: {
          status: product.status,
          domain: product.domain,
          target: product.target,
          role: product.role
        }
      });
    });

    // Add sample requirement nodes
    this.addNode({
      id: "REQ-001",
      type: "requirement",
      label: "Implement knowledge graph service",
      attributes: { status: "COMPLETED" }
    });

    this.addNode({
      id: "REQ-002",
      type: "requirement",
      label: "Add insight generation method",
      attributes: { status: "IN_PROGRESS" }
    });

    // Add sample evidence nodes
    this.addNode({
      id: "EVID-001",
      type: "evidence",
      label: "Test execution results",
      attributes: { status: "PASSED" }
    });

    // Add sample edges
    this.addEdge({
      id: "EDGE-001",
      source: "REQ-001",
      target: "EVID-001",
      type: "has-evidence"
    });
  }

  addNode(node: KnowledgeNode) {
    this.mutableNodes.set(node.id, node);
    recordRuntimeInvocation({
      capabilityId: "knowledge-graph",
      operationId: "add-node",
      sourceRef: "KnowledgeGraphService.addNode",
      success: true,
      input: { nodeId: node.id, nodeType: node.type },
      result: { nodeAdded: true },
    });
  }

  addEdge(edge: KnowledgeEdge) {
    this.mutableEdges.set(edge.id, edge);
    recordRuntimeInvocation({
      capabilityId: "knowledge-graph",
      operationId: "add-edge",
      sourceRef: "KnowledgeGraphService.addEdge",
      success: true,
      input: { edgeId: edge.id, source: edge.source, target: edge.target },
      result: { edgeAdded: true },
    });
  }

  getSnapshot(): KnowledgeGraphSnapshot {
    return {
      nodes: Array.from(this.mutableNodes.values()),
      edges: Array.from(this.mutableEdges.values())
    };
  }

  generateInsights(query: string): { insights: Array<{ type: string; description: string; evidence: string[] }> } {
    const snapshot = this.getSnapshot();
    const insights: Array<{ type: string; description: string; evidence: string[] }> = [];
    
    // Analyze node distribution
    const nodeTypeCounts = new Map<string, number>();
    snapshot.nodes.forEach(node => {
      nodeTypeCounts.set(node.type, (nodeTypeCounts.get(node.type) || 0) + 1);
    });
    
    // Generate insight about entity distribution
    insights.push({
      type: "entity-distribution",
      description: `Knowledge graph contains ${snapshot.nodes.length} nodes across ${nodeTypeCounts.size} entity types`,
      evidence: [`Total nodes: ${snapshot.nodes.length}`, `Total edges: ${snapshot.edges.length}`]
    });
    
    // Generate insight about product connections
    const productNodes = snapshot.nodes.filter(node => node.type === "product");
    if (productNodes.length > 0) {
      insights.push({
        type: "product-ecosystem",
        description: `Found ${productNodes.length} active products in the ecosystem`,
        evidence: productNodes.map(node => `Product: ${node.label} (${node.attributes.domain})`)
      });
    }
    
    // Generate insight about requirement coverage
    const requirementNodes = snapshot.nodes.filter(node => node.type === "requirement");
    if (requirementNodes.length > 0) {
      const completedRequirements = requirementNodes.filter(node => node.attributes.status === "COMPLETED").length;
      insights.push({
        type: "requirement-coverage",
        description: `${completedRequirements} of ${requirementNodes.length} requirements are completed`,
        evidence: [`Completed: ${completedRequirements}`, `Total: ${requirementNodes.length}`]
      });
    }
    
    // Generate insight about evidence coverage
    const evidenceNodes = snapshot.nodes.filter(node => node.type === "evidence");
    if (evidenceNodes.length > 0) {
      insights.push({
        type: "evidence-traceability",
        description: `Found ${evidenceNodes.length} evidence records linked to requirements`,
        evidence: evidenceNodes.slice(0, 3).map(node => `Evidence: ${node.label}`)
      });
    }
    
    recordRuntimeInvocation({
      capabilityId: "knowledge-graph",
      operationId: "generate-insights",
      sourceRef: "KnowledgeGraphService.generateInsights",
      success: true,
      input: { query },
      result: { insightCount: insights.length },
    });
    
    return { insights };
  }
}

export const knowledgeGraphService = new KnowledgeGraphService();