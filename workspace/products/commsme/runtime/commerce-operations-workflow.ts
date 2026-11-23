import { WorkflowDefinition } from '../../workspace/core/workflow/types';

export const COMMSME_COMMERCE_OPERATIONS_WORKFLOW: WorkflowDefinition = {
  id: "commsme-commerce-operations-001",
  semanticBoundary: { domain: "umkm-commerce-operations" },
  authorityBoundary: { owner: "commsme-team", authorization: "business-owner" },
  executionBoundary: { runtime: "eos-workflow-engine" },
  presentationBoundary: { face: "commsme-commerce-dashboard" },
  steps: [
    { id: "product_listing_created", capability: "ecommerce-ops", command: "listing.create" },
    { id: "marketplace_published", capability: "ecommerce-ops", command: "marketplace.publish" },
    { id: "order_received", capability: "ecommerce-ops", command: "order.receive" },
    { id: "fulfillment_coordinated", capability: "digital-operations", command: "fulfillment.coordinate" },
    { id: "delivery_confirmed", capability: "ecommerce-ops", command: "delivery.confirm" },
    { id: "customer_feedback_collected", capability: "digital-operations", command: "feedback.collect" },
    { id: "evidence_archived", capability: "governance-evidence", command: "evidence.archive" },
    { id: "completed", capability: "workflow-engine", command: "workflow.transition" }
  ]
};