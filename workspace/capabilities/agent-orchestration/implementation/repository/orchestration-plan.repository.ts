// @ts-nocheck
import type {
  OrchestrationPlan,
  OrchestrationPlanRepository,
} from "../contracts/index.js";

const PLANS: readonly OrchestrationPlan[] = Object.freeze([
  {
    id: "test-simple-plan",
    name: "Test Simple Plan",
    description: "Test",
    status: "ready",
    workItems: [
      {
        id: "step-1",
        workflowId: "test-workflow",
        agentRole: "test-agent",
        description: "Test step",
        defaultInputs: {},
        evidenceContract: {
          required: true,
          evidenceType: "test-execution",
          correlationId: "test-work-id"
        }
      }
    ]
  },
  {
    id: "c3-a-sequential-integration",
    name: "C3-A Sequential Cross-Product Integration",
    description: "Sequential integration workflow across Services.ID → Digital Operations → LawyersHub → ILC, preserving continuous Work identity across all product contexts.",
    status: "ready",
    workItems: [
      {
        id: "services-id-initiation",
        workflowId: "services-id.identity-verification",
        agentRole: "services-id-agent",
        description: "Initiate Work from Services.ID with continuous workId invariant.",
        defaultInputs: {
          workId: "work-c3-a-001",
          serviceId: "sid-001"
        },
        evidenceContract: {
          required: true,
          evidenceType: "work-initiation",
          correlationId: "work-c3-a-001"
        }
      },
      {
        id: "digital-operations-identity-verification",
        workflowId: "digital-operations.identity-verification",
        agentRole: "digital-operations-agent",
        description: "Pass Work to Digital Operations for identity verification step.",
        defaultInputs: {
          workId: "work-c3-a-001"
        },
        evidenceContract: {
          required: true,
          evidenceType: "identity-verification",
          correlationId: "work-c3-a-001"
        }
      },
      {
        id: "lawyershub-compliance-verification",
        workflowId: "lawyershub.compliance-verification",
        agentRole: "lawyershub-agent",
        description: "Pass Work to LawyersHub for compliance verification step.",
        defaultInputs: {
          workId: "work-c3-a-001"
        },
        evidenceContract: {
          required: true,
          evidenceType: "compliance-verification",
          correlationId: "work-c3-a-001"
        }
      },
      {
        id: "ilc-legal-case-verification",
        workflowId: "ilc.legal-case-verification",
        agentRole: "ilc-agent",
        description: "Pass Work to ILC for final legal case verification and completion.",
        defaultInputs: {
          workId: "work-c3-a-001"
        },
        evidenceContract: {
          required: true,
          evidenceType: "legal-case-verification",
          correlationId: "work-c3-a-001"
        }
      }
    ]
  },
  {
    id: "orchestrate-requirement-delivery",
    name: "Orchestrate Requirement Delivery",
    description:
      "Coordinates requirement readiness and supporting evidence collection before downstream delivery steps.",
    status: "ready",
    workItems: [
      {
        id: "delivery-readiness",
        workflowId: "requirement-delivery-readiness",
        agentRole: "delivery-agent",
        description: "Validate requirement readiness through RTM and evidence coverage.",
        defaultInputs: { requirementId: "req-003" },
      },
    ],
  },
  {
    id: "orchestrate-evidence-review",
    name: "Orchestrate Evidence Review",
    description:
      "Coordinates a review pass over run-scoped evidence and acceptance artifacts.",
    status: "ready",
    workItems: [
      {
        id: "evidence-review",
        workflowId: "evidence-run-review",
        agentRole: "evidence-agent",
        description: "Review run evidence, acceptance count, and metrics count.",
        defaultInputs: { runId: "run-007" },
      },
    ],
  },
  {
    id: "investigate-ambiguous-requirement",
    name: "Investigate Ambiguous Requirement (AI-on-Demand)",
    description:
      "AI-powered investigation of requirements with unknown verification status to resolve ambiguity and determine true readiness.",
    status: "ready",
    workItems: [
      {
        id: "requirement-investigation",
        workflowId: "ai-investigate-requirement",
        agentRole: "ai-investigation-agent",
        description: "Perform deep root cause analysis on requirement with unknown verification status.",
        defaultInputs: {},
      },
    ],
  },
  {
    id: "orchestrate-external-system-handoff",
    name: "Orchestrate External System Handoff (W-004/W-005 Cross-Boundary)",
    description:
      "Coordinates human→agent→external system Work traversal across economic boundaries, preserving Work ID invariant.",
    status: "ready",
    workItems: [
      {
        id: "human-submission",
        workflowId: "requirement-delivery-readiness",
        agentRole: "human-compliance-officer",
        description: "Human initiates regulatory workflow submission from government workspace.",
        defaultInputs: {
          requirementId: "req_w005_regulatory_filing_abc123"
        },
      },
      {
        id: "agent-orchestration-step",
        workflowId: "requirement-delivery-readiness",
        agentRole: "system-regulatory-agent",
        description: "AI agent validates authorization and routes Work to external system.",
        defaultInputs: {
          requirementId: "req_w005_regulatory_filing_abc123"
        },
      },
      {
        id: "external-submission",
        workflowId: "requirement-delivery-readiness",
        agentRole: "external-system-gateway",
        description: "Gateway submits Work to government portal via CMBCD Proxy mode.",
        defaultInputs: {
          requirementId: "req_w005_regulatory_filing_abc123"
        },
      },
      {
        id: "human-review",
        workflowId: "requirement-delivery-readiness",
        agentRole: "human-compliance-officer",
        description: "Human reviews submission confirmation and finalizes Work.",
        defaultInputs: {
          requirementId: "req_w005_regulatory_filing_abc123"
        },
      },
    ],
  },
  {
    id: "orchestrate-subscription-monthly-work",
    name: "Orchestrate Subscription Monthly Work Generation",
    description:
      "Membuat Work baru setiap bulan untuk langganan managed service (monthly-retainer/yearly-managed), mendukung recurring workflow di digital-operations.",
    status: "ready",
    workItems: [
      {
        id: "subscription-validation",
        workflowId: "requirement-delivery-readiness",
        agentRole: "subscription-agent",
        description: "Validasi status langganan aktif dan tipe langganan sebelum generate work baru.",
        defaultInputs: {
          requirementId: "req_subscription_monthly_base"
        },
      },
      {
        id: "monthly-maintenance-generation",
        workflowId: "requirement-delivery-readiness",
        agentRole: "system-maintenance-agent",
        description: "Generate work item maintenance bulanan sesuai intervalDays dari langganan.",
        defaultInputs: {
          requirementId: "req_subscription_monthly_maintenance"
        },
      },
      {
        id: "billing-date-update",
        workflowId: "requirement-delivery-readiness",
        agentRole: "subscription-billing-agent",
        description: "Update nextBillingDate di WorkAggregate sesuai recurringIntervalDays dari langganan.",
        defaultInputs: {
          requirementId: "req_subscription_billing_update"
        },
      },
    ],
  },
  {
    id: "orchestrate-smace-commercial-transaction",
    name: "Orchestrate SMACE Commercial Transaction (E2E Business Lifecycle)",
    description:
      "Coordinates human/agent traversal of full commercial workflow for content package creation, preserving logicalWorkId invariant across all actors and surfaces.",
    status: "ready",
    workItems: [
      {
        id: "customer-brief-submission",
        workflowId: "requirement-delivery-readiness",
        agentRole: "human-customer",
        description: "Customer submits brief dan requirement untuk paket konten e-commerce.",
        defaultInputs: {
          requirementId: "req_smace_commercial_product_photography"
        },
      },
      {
        id: "work-creation-core",
        workflowId: "requirement-delivery-readiness",
        agentRole: "system-work-core-agent",
        description: "AI agent membuat Work canonical di Work Core dengan estimated_cost/reserved_cost terpisah.",
        defaultInputs: {
          requirementId: "req_smace_commercial_product_photography"
        },
      },
      {
        id: "budget-validation",
        workflowId: "requirement-delivery-readiness",
        agentRole: "system-budget-agent",
        description: "Validasi budget availability, reservasi reserved_cost, dan cek threshold 80% alert (BUD-001).",
        defaultInputs: {
          requirementId: "req_smace_commercial_product_photography"
        },
      },
      {
        id: "content-generation",
        workflowId: "requirement-delivery-readiness",
        agentRole: "system-comfyui-agent",
        description: "Jalankan generasi konten di ComfyUI (replaceable runtime), catat semua attempt/retry.",
        defaultInputs: {
          requirementId: "req_smace_commercial_product_photography"
        },
      },
      {
        id: "quality-review",
        workflowId: "requirement-delivery-readiness",
        agentRole: "human-quality-reviewer",
        description: "Human reviewer melakukan quality check dan approve/reject konten yang dihasilkan.",
        defaultInputs: {
          requirementId: "req_smace_commercial_product_photography"
        },
      },
      {
        id: "final-approval",
        workflowId: "requirement-delivery-readiness",
        agentRole: "human-customer",
        description: "Customer memberikan final approval untuk paket konten.",
        defaultInputs: {
          requirementId: "req_smace_commercial_product_photography"
        },
      },
      {
        id: "package-delivery",
        workflowId: "requirement-delivery-readiness",
        agentRole: "system-delivery-agent",
        description: "Deliver paket konten ke customer workspace dengan manifest lengkap.",
        defaultInputs: {
          requirementId: "req_smace_commercial_product_photography"
        },
      },
      {
        id: "cost-reconciliation",
        workflowId: "requirement-delivery-readiness",
        agentRole: "system-economics-agent",
        description: "Rekonsiliasi actual_cost dengan provider usage, hitung margin, dan catat evidence lengkap (BUD-008).",
        defaultInputs: {
          requirementId: "req_smace_commercial_product_photography"
        },
      },
    ],
  },
  {
    id: "orchestrate-enterprise-onboarding",
    name: "Orchestrate Enterprise Onboarding (digiop-104)",
    description:
      "Mengorkestrasi onboarding end-to-end untuk pelanggan paket Managed Digital Business Operations, termasuk provisioning dedicated SRE, setup monitoring 24/7, dan onboarding meeting dengan account manager.",
    status: "ready",
    workItems: [
      {
        id: "customer-verification",
        workflowId: "requirement-delivery-readiness",
        agentRole: "compliance-agent",
        description: "Verifikasi identitas dan kelengkapan data pelanggan enterprise.",
        defaultInputs: {
          requirementId: "req_digiop_104_enterprise_verification"
        },
      },
      {
        id: "sre-assignment",
        workflowId: "requirement-delivery-readiness",
        agentRole: "sre-manager",
        description: "Assign dedicated SRE untuk pelanggan enterprise.",
        defaultInputs: {
          requirementId: "req_digiop_104_sre_assignment"
        },
      },
      {
        id: "monitoring-setup",
        workflowId: "requirement-delivery-readiness",
        agentRole: "infrastructure-agent",
        description: "Setup monitoring 24/7 dan alerting untuk infrastructure pelanggan.",
        defaultInputs: {
          requirementId: "req_digiop_104_monitoring_setup"
        },
      },
      {
        id: "onboarding-meeting",
        workflowId: "requirement-delivery-readiness",
        agentRole: "account-manager",
        description: "Jadwalkan dan jalankan meeting onboarding dengan pelanggan.",
        defaultInputs: {
          requirementId: "req_digiop_104_onboarding_meeting",
          actorMetadata: {
            role: "account-manager",
            displayName: "Account Manager"
          }
        },
      },
      {
        id: "go-live-confirmation",
        workflowId: "requirement-delivery-readiness",
        agentRole: "delivery-agent",
        description: "Konfirmasi go-live dan serahkan akses lengkap ke pelanggan.",
        defaultInputs: {
          requirementId: "req_digiop_104_go_live"
        },
      },
    ],
  },
  {
    id: "cross-product-compliance-verification",
    name: "Cross-Product Legal Compliance Verification",
    description: "Orchestrates cross-product compliance verification between Digital Operations and LawyersHub",
    status: "ready",
    workItems: [
      {
        id: "step-1",
        workflowId: "dispatch-compliance-request",
        agentRole: "digital-operations",
        description: "Digital Operations submits compliance verification request",
        defaultInputs: {
          action: "submit-compliance-request"
        }
      },
      {
        id: "step-2",
        workflowId: "analyze-compliance-requirements",
        agentRole: "lawyershub",
        description: "LawyersHub analyzes compliance requirements for operational workflow",
        defaultInputs: {
          action: "analyze-compliance"
        }
      },
      {
        id: "step-3",
        workflowId: "return-compliance-results",
        agentRole: "digital-operations",
        description: "Digital Operations receives compliance verification results",
        defaultInputs: {
          action: "process-compliance-results"
        }
      }
    ]
  },
  {
    id: "lawyershub-ilc-compliance-verification",
    name: "LawyersHub ↔ ILC Compliance Verification",
    description: "Orchestrates cross-product compliance verification between LawyersHub and ILC",
    status: "ready",
    workItems: [
      {
        id: "step-1",
        workflowId: "submit-legal-matter-for-compliance",
        agentRole: "lawyershub",
        description: "LawyersHub submits legal matter for compliance verification",
        defaultInputs: {
          action: "submit-compliance-request"
        }
      },
      {
        id: "step-2",
        workflowId: "analyze-legal-matter-compliance",
        agentRole: "ilc",
        description: "ILC analyzes legal matter against compliance requirements",
        defaultInputs: {
          action: "analyze-compliance"
        }
      },
      {
        id: "step-3",
        workflowId: "return-compliance-results-to-lawyershub",
        agentRole: "lawyershub",
        description: "LawyersHub receives compliance verification results",
        defaultInputs: {
          action: "process-compliance-results"
        }
      }
    ]
  },
  {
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
  }
]);

export { PLANS };

export const OrchestrationPlanRepositoryInMemory: OrchestrationPlanRepository = {
  kind: "repository",
  entityName: "OrchestrationPlan",
  list() {
    return PLANS.map((plan) => ({
      ...plan,
      workItems: plan.workItems.map((item) => ({
        ...item,
        defaultInputs: { ...item.defaultInputs },
      })),
    }));
  },
  byId(id) {
    const plan = PLANS.find((item) => item.id === id);
    return plan === undefined
      ? undefined
      : {
          ...plan,
          workItems: plan.workItems.map((item) => ({
            ...item,
            defaultInputs: { ...item.defaultInputs },
          })),
        };
  },
} as const;