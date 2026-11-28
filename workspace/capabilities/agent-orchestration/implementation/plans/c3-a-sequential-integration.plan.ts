// @ts-nocheck
import type { OrchestrationPlan } from "../contracts/index.js";

export const c3aSequentialIntegrationPlan: OrchestrationPlan = {
  id: "c3-a-sequential-integration",
  name: "C3-A Sequential Integrated Cross-Product Execution",
  description: "Orchestrates end-to-end sequential Work journey across four products: Services.ID → Digital Operations → LawyersHub → ILC",
  status: "ready",
  workItems: [
    {
      id: "step-1",
      workflowId: "submit-service-request-for-identity-verification",
      agentRole: "services-id",
      description: "Services.ID initiates Work by submitting service request for identity verification",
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
      workflowId: "dispatch-compliance-request",
      agentRole: "digital-operations",
      description: "Digital Operations submits compliance verification request to LawyersHub",
      defaultInputs: {
        action: "submit-compliance-request"
      }
    },
    {
      id: "step-4",
      workflowId: "analyze-compliance-requirements",
      agentRole: "lawyershub",
      description: "LawyersHub analyzes compliance requirements for operational workflow",
      defaultInputs: {
        action: "analyze-compliance"
      }
    },
    {
      id: "step-5",
      workflowId: "submit-legal-matter-for-compliance",
      agentRole: "lawyershub",
      description: "LawyersHub submits legal matter for final compliance verification to ILC",
      defaultInputs: {
        action: "submit-final-compliance-request"
      }
    },
    {
      id: "step-6",
      workflowId: "analyze-legal-matter-compliance",
      agentRole: "ilc",
      description: "ILC analyzes legal matter against compliance requirements and issues final validation",
      defaultInputs: {
        action: "perform-final-legal-validation"
      }
    }
  ]
};