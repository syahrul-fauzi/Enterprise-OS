import { WorkflowDefinition } from '../../workspace/core/workflow/types';

export const COMMSME_BUSINESS_INTELLIGENCE_WORKFLOW: WorkflowDefinition = {
  id: "commsme-business-intelligence-001",
  semanticBoundary: { domain: "umkm-business-intelligence" },
  authorityBoundary: { owner: "commsme-team", authorization: "business-owner" },
  executionBoundary: { runtime: "eos-workflow-engine" },
  presentationBoundary: { face: "commsme-intelligence-dashboard" },
  steps: [
    { id: "performance_data_collected", capability: "business-intelligence", command: "data.collect" },
    { id: "cost_analysis_generated", capability: "business-intelligence", command: "cost.analyze" },
    { id: "demand_signals_processed", capability: "business-intelligence", command: "demand.analyze" },
    { id: "opportunity_identified", capability: "business-intelligence", command: "opportunity.identify" },
    { id: "recommendation_generated", capability: "business-intelligence", command: "recommendation.generate" },
    { id: "evidence_archived", capability: "governance-evidence", command: "evidence.archive" },
    { id: "completed", capability: "workflow-engine", command: "workflow.transition" }
  ]
};