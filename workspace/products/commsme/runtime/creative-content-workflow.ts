// @ts-nocheck
import type { WorkflowStep, WorkflowDefinition } from "@repo/core-kernel/registry/capability-command-registry";
import { isValidWorkflowDefinition } from "@repo/core-kernel/registry/capability-command-registry";

export const COMMSME_CREATIVE_CONTENT_WORKFLOW: WorkflowDefinition = {
  id: "commsme-creative-content-001",
  productId: "commsme",
  identityBoundary: {
    tenantId: "tenant-commsme-001",
    organizationId: "org-umkm-commsme",
    authorizedActors: ["system", "umkm-owner", "creative-designer", "content-producer", "brand-reviewer"]
  },
  semanticBoundary: {
    domain: "umkm-creative-content-production",
    primaryIntent: "Produksi konten kreatif, desain produk, fotografi, dan visual assets untuk kebutuhan bisnis UMKM",
    workType: "umkm-creative-content-workflow",
    requirements: ["creative-brief", "brand-compliance", "content-generation", "photography-production", "evidence-chain"]
  },
  authorityBoundary: {
    requiredCapabilities: ["smace.content.generate", "redesign.photography.generate", "governance-evidence.archive"],
    policyIds: ["umkm-creative-compliance-policy", "content-credentials-integrity-policy"],
    delegable: true,
    approvalThreshold: 1
  },
  executionBoundary: {
    workspaceId: "workspace-commsme.creative-content",
    runtimeEnvironment: "production",
    assignedActors: ["system", "umkm-owner", "creative-designer"],
    externalSystemIds: ["comfyui-system", "adobe-system", "c2pa-credentials-system"],
    executionFrame: "constrained-gui"
  },
  presentationBoundary: {
    supportedFaces: ["human", "agent", "api"],
    defaultLayout: "commsme-creative-studio-dashboard",
    mobileEnabled: true,
    apiEnabled: true
  },
  productRef: "product-commsme-001",
  caseRef: "case-commsme-creative-content-001",
  label: "Brief Kreatif → Desain Dihasilkan → Fotografi Diproduksi → Brand Divalidasi → Bukti Tersimpan → Selesai",
  initialStep: "creative_brief_submitted",
  terminalStep: "completed",
  steps: [
    {
      id: "creative_brief_submitted",
      label: "Brief Kreatif Diajukan",
      capability: "smace",
      command: "content.generate",
      description: "Brief kreatif dengan spesifikasi desain, gaya visual, dan kebutuhan konten diajukan",
      requiredRoles: ["umkm-owner", "system"]
    },
    {
      id: "design_generated",
      label: "Desain Dihasilkan",
      capability: "smace",
      command: "content.generate",
      description: "Desain produk, branding, packaging, dan visual assets dihasilkan melalui SMACE",
      requiredRoles: ["creative-designer", "system"]
    },
    {
      id: "photography_produced",
      label: "Fotografi Produk Diproduksi",
      capability: "redesign",
      command: "photography.generate",
      description: "Fotografi produk profesional, foto lifestyle, dan materi promosi diproduksi",
      requiredRoles: ["content-producer", "system"]
    },
    {
      id: "brand_compliance_validated",
      label: "Kesesuaian Brand Divalidasi",
      capability: "smace",
      command: "content.generate",
      description: "Semua konten divalidasi terhadap guideline brand dan standar kualitas",
      requiredRoles: ["brand-reviewer", "system"]
    },
    {
      id: "evidence_archived",
      label: "Bukti Kredensial Konten Tersimpan",
      capability: "governance-evidence",
      command: "evidence.archive",
      description: "Kredensial konten C2PA, chain of evidence, dan metadata produksi terarsipkan",
      requiredRoles: ["system"]
    },
    {
      id: "completed",
      label: "Konten Kreatif Siap Digunakan",
      capability: "workflow-engine",
      command: "workflow.transition",
      description: "Semua asset kreatif selesai diproduksi, tervalidasi, dan siap digunakan untuk kebutuhan bisnis",
      requiredRoles: ["umkm-owner", "system"]
    }
  ] as const,
  transitions: {
    "creative_brief_submitted→design_generated": { from: "creative_brief_submitted", to: "design_generated", requiredRoles: ["umkm-owner", "system"] },
    "design_generated→photography_produced": { from: "design_generated", to: "photography_produced", requiredRoles: ["creative-designer", "system"] },
    "photography_produced→brand_compliance_validated": { from: "photography_produced", to: "brand_compliance_validated", requiredRoles: ["content-producer", "system"] },
    "brand_compliance_validated→evidence_archived": { from: "brand_compliance_validated", to: "evidence_archived", requiredRoles: ["brand-reviewer", "system"] },
    "evidence_archived→completed": { from: "evidence_archived", to: "completed", requiredRoles: ["umkm-owner", "system"] }
  } as const
};

if (!isValidWorkflowDefinition(COMMSME_CREATIVE_CONTENT_WORKFLOW)) {
  throw new Error("[COMMSME_CREATIVE_CONTENT_WORKFLOW] Invalid workflow definition - fails core-kernel isValidWorkflowDefinition check");
}

console.log("[COMMSME_CREATIVE_CONTENT_WORKFLOW] ✅ Workflow for Creative & Content Production validated successfully");