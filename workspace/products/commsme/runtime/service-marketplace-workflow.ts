// @ts-nocheck
import type { WorkflowStep, WorkflowDefinition } from "@repo/core-kernel/registry/capability-command-registry";
import { isValidWorkflowDefinition } from "@repo/core-kernel/registry/capability-command-registry";

export const COMMSME_SERVICE_MARKETPLACE_WORKFLOW: WorkflowDefinition = {
  id: "commsme-service-marketplace-001",
  productId: "commsme",
  identityBoundary: {
    tenantId: "tenant-commsme-001",
    organizationId: "org-umkm-commsme",
    authorizedActors: ["system", "umkm-owner", "service-provider", "deal-coordinator", "service-reviewer"]
  },
  semanticBoundary: {
    domain: "umkm-service-marketplace",
    primaryIntent: "Discovery, quotation, provider matching, dan booking jasa profesional untuk kebutuhan bisnis UMKM",
    workType: "umkm-service-marketplace-workflow",
    requirements: ["service-discovery", "provider-catalog", "quotation-process", "service-execution", "performance-review"]
  },
  authorityBoundary: {
    requiredCapabilities: ["service-discovery.find", "deal-coordinator.quote.create", "governance-evidence.archive"],
    policyIds: ["umkm-service-marketplace-policy", "provider-performance-policy"],
    delegable: true,
    approvalThreshold: 1
  },
  executionBoundary: {
    workspaceId: "workspace-commsme.service-marketplace",
    runtimeEnvironment: "production",
    assignedActors: ["system", "umkm-owner", "service-provider"],
    externalSystemIds: ["services-id-system", "deal-coordinator-system", "payment-system"],
    executionFrame: "constrained-gui"
  },
  presentationBoundary: {
    supportedFaces: ["human", "agent", "api"],
    defaultLayout: "commsme-service-marketplace-dashboard",
    mobileEnabled: true,
    apiEnabled: true
  },
  productRef: "product-commsme-001",
  caseRef: "case-commsme-service-marketplace-001",
  label: "Kebutuhan Jasa → Provider Ditemukan → Penawaran Dibuat → Jasa Dipesan → Eksekusi Selesai → Selesai",
  initialStep: "service_requirement_submitted",
  terminalStep: "completed",
  steps: [
    {
      id: "service_requirement_submitted",
      label: "Kebutuhan Jasa Diajukan",
      capability: "service-discovery",
      command: "service.find",
      description: "Kebutuhan jasa profesional, spesifikasi, dan anggaran diajukan",
      requiredRoles: ["umkm-owner", "system"]
    },
    {
      id: "provider_matched",
      label: "Provider Jasa Ditemukan",
      capability: "service-discovery",
      command: "service.find",
      description: "Penyedia jasa profesional yang sesuai dengan kebutuhan dicocokkan",
      requiredRoles: ["system"]
    },
    {
      id: "quotation_created",
      label: "Penawaran Dibuat",
      capability: "deal-coordinator",
      command: "quote.create",
      description: "Penawaran harga, timeline, dan ruang lingkup pekerjaan dibuat oleh provider",
      requiredRoles: ["service-provider", "system"]
    },
    {
      id: "service_booked",
      label: "Jasa Dipesan",
      capability: "deal-coordinator",
      command: "quote.create",
      description: "UMKM menyetujui penawaran dan memesan jasa profesional",
      requiredRoles: ["umkm-owner", "system"]
    },
    {
      id: "service_executed",
      label: "Jasa Dieksekusi",
      capability: "service-discovery",
      command: "service.find",
      description: "Jasa profesional dieksekusi sesuai dengan ruang lingkup yang disepakati",
      requiredRoles: ["service-provider", "system"]
    },
    {
      id: "performance_reviewed",
      label: "Kinerja Provider Direview",
      capability: "governance-evidence",
      command: "evidence.archive",
      description: "UMKM memberikan review dan rating terhadap kinerja penyedia jasa",
      requiredRoles: ["umkm-owner", "system"]
    },
    {
      id: "completed",
      label: "Transaksi Jasa Selesai",
      capability: "workflow-engine",
      command: "workflow.transition",
      description: "Transaksi jasa profesional selesai, bukti terarsipkan, dan siap untuk kebutuhan berikutnya",
      requiredRoles: ["umkm-owner", "system"]
    }
  ] as const,
  transitions: {
    "service_requirement_submitted→provider_matched": { from: "service_requirement_submitted", to: "provider_matched", requiredRoles: ["system"] },
    "provider_matched→quotation_created": { from: "provider_matched", to: "quotation_created", requiredRoles: ["service-provider", "system"] },
    "quotation_created→service_booked": { from: "quotation_created", to: "service_booked", requiredRoles: ["umkm-owner", "system"] },
    "service_booked→service_executed": { from: "service_booked", to: "service_executed", requiredRoles: ["service-provider", "system"] },
    "service_executed→performance_reviewed": { from: "service_executed", to: "performance_reviewed", requiredRoles: ["umkm-owner", "system"] },
    "performance_reviewed→completed": { from: "performance_reviewed", to: "completed", requiredRoles: ["umkm-owner", "system"] }
  } as const
};

if (!isValidWorkflowDefinition(COMMSME_SERVICE_MARKETPLACE_WORKFLOW)) {
  throw new Error("[COMMSME_SERVICE_MARKETPLACE_WORKFLOW] Invalid workflow definition - fails core-kernel isValidWorkflowDefinition check");
}

console.log("[COMMSME_SERVICE_MARKETPLACE_WORKFLOW] ✅ Workflow for Service Marketplace validated successfully");