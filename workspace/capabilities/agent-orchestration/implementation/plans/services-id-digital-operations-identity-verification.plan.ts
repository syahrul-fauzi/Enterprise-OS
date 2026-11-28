// @ts-nocheck
import type { OrchestrationPlan } from "../contracts/index.js";

export const servicesIdDigitalOperationsIdentityVerificationPlan: OrchestrationPlan = {
  id: "services-id-digital-operations-identity-verification",
  name: "Services.ID ↔ Digital Operations Identity Verification",
  description: "Orchestrates cross-product identity verification between Services.ID and Digital Operations",
  status: "ready",
  workItems: [
    {
      id: "step-1",
      workflowId: "submit-service-request-for-identity-verification",
      agentRole: "services-id",
      description: "Services.ID submits service request for identity verification",
      defaultInputs: {
        action: "submit-identity-verification-request"
      }
    },
    {
      id: "step-2",
      workflowId: "verify-identity-against-digital-operations",
      agentRole: "digital-operations",
      description: "Digital Operations verifies identity against operational records",
      defaultInputs: {
        action: "verify-identity"
      }
    },
    {
      id: "step-3",
      workflowId: "return-identity-verification-results-to-services-id",
      agentRole: "services-id",
      description: "Services.ID receives identity verification results",
      defaultInputs: {
        action: "process-identity-verification-results"
      }
    }
  ]
};