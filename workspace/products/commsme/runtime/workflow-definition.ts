// @ts-nocheck
import type { WorkflowStep, WorkflowDefinition } from "@repo/core-kernel/registry/capability-command-registry";
import { isValidWorkflowDefinition } from "@repo/core-kernel/registry/capability-command-registry";

export const COMMSME_BUSINESS_CREATION_WORKFLOW: WorkflowDefinition = {
  id: "commsme-business-creation-001",
  productId: "commsme",
  identityBoundary: {
    tenantId: "tenant-commsme-001",
    organizationId: "org-umkm-commsme",
    authorizedActors: ["system", "umkm-owner", "legal-counsel", "service-provider", "commerce-operator"]
  },
  semanticBoundary: {
    domain: "umkm-business-creation",
    primaryIntent: "Pembentukan usaha, legalitas, dan perizinan UMKM dari ide sampai siap beroperasi",
    workType: "umkm-business-creation-workflow",
    requirements: ["business-profile-creation", "business-model-validation", "establishment-application", "licensing-verification", "evidence-preservation"]
  },
  authorityBoundary: {
    requiredCapabilities: ["work-formation.create", "legal-case.create", "service-discovery.find", "deal-coordinator.quote", "governance-evidence.archive"],
    policyIds: ["umkm-establishment-governance-policy", "legal-evidence-integrity-policy"],
    delegable: false,
    approvalThreshold: 1
  },
  executionBoundary: {
    workspaceId: "workspace-commsme.business-creation",
    runtimeEnvironment: "production",
    assignedActors: ["system", "umkm-owner", "legal-counsel"],
    externalSystemIds: ["oss-system", "kemenkumham-system", "djp-system"],
    executionFrame: "constrained-gui"
  },
  presentationBoundary: {
    supportedFaces: ["human", "agent", "api"],
    defaultLayout: "commsme-business-creation-dashboard",
    mobileEnabled: true,
    apiEnabled: true
  },
  productRef: "product-commsme-001",
  caseRef: "case-commsme-business-creation-001",
  label: "Business Idea → Business Profile → Legal Case → Service Provider → Evidence Archived → Completed",
  initialStep: "business_idea",
  terminalStep: "completed",
  steps: [
    {
      id: "business_idea",
      label: "Ide Bisnis Divalidasi",
      capability: "work-formation",
      command: "work.create",
      description: "Ide bisnis UMKM divalidasi dan dicatat sebagai canonical Work",
      requiredRoles: ["umkm-owner", "system"]
    },
    {
      id: "business_profile_created",
      label: "Profil Bisnis Dibuat",
      capability: "work-formation",
      command: "work.update",
      description: "Profil bisnis, model usaha, dan rencana operasional dibuat",
      requiredRoles: ["umkm-owner", "system"]
    },
    {
      id: "legal_case_opened",
      label: "Kasus Hukum Dibuka",
      capability: "legal-case",
      command: "case.create",
      description: "Kasus hukum untuk pembentukan usaha dan perizinan dibuka di LawyersHub",
      requiredRoles: ["legal-counsel", "system"]
    },
    {
      id: "service_provider_matched",
      label: "Penyedia Jasa Ditemukan",
      capability: "service-discovery",
      command: "service.find",
      description: "Penyedia jasa profesional untuk legalitas dan perizinan dicocokkan",
      requiredRoles: ["service-provider", "system"]
    },
    {
      id: "evidence_archived",
      label: "Bukti Eksekusi Terarsipkan",
      capability: "governance-evidence",
      command: "evidence.archive",
      description: "Semua bukti eksekusi, dokumen perizinan, dan respons pemerintah terarsipkan",
      requiredRoles: ["system"]
    },
    {
      id: "completed",
      label: "UMKM Siap Beroperasi",
      capability: "workflow-engine",
      command: "workflow.transition",
      description: "UMKM selesai dibentuk, legalitas lengkap, siap untuk tahap berikutnya",
      requiredRoles: ["umkm-owner", "system"]
    }
  ] as const,
  transitions: {
    "business_idea→business_profile_created": { from: "business_idea", to: "business_profile_created", requiredRoles: ["umkm-owner", "system"] },
    "business_profile_created→legal_case_opened": { from: "business_profile_created", to: "legal_case_opened", requiredRoles: ["legal-counsel", "system"] },
    "legal_case_opened→service_provider_matched": { from: "legal_case_opened", to: "service_provider_matched", requiredRoles: ["service-provider", "system"] },
    "service_provider_matched→evidence_archived": { from: "service_provider_matched", to: "evidence_archived", requiredRoles: ["system"] },
    "evidence_archived→completed": { from: "evidence_archived", to: "completed", requiredRoles: ["umkm-owner", "system"] }
  } as const
};

if (!isValidWorkflowDefinition(COMMSME_BUSINESS_CREATION_WORKFLOW)) {
  throw new Error("[COMMSME_BUSINESS_CREATION_WORKFLOW] Invalid workflow definition - fails core-kernel isValidWorkflowDefinition check");
}

console.log("[COMMSME_BUSINESS_CREATION_WORKFLOW] ✅ Workflow for Business Creation validated successfully");