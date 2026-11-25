import { z } from "zod";
import type { WorkId, TenantId, WorkspaceId } from "./identity.contracts.js";

export const TaskPackageIdentitySchema = z.object({
  package_id: z.string().min(1),
  package_version: z.string().regex(/^\d+\.\d+\.\d+$/),
  status: z.enum(["DRAFT", "ACTIVE", "COMPLETED", "ARCHIVED"]),
  created_at: z.string().datetime(),
  author: z.string().min(1),
});

export type WorkReference = {
  work_ref: WorkId;
  work_version: string;
  tenant_id: TenantId;
  workspace_id?: WorkspaceId;
};

export const WorkReferenceSchema: z.ZodType<WorkReference> = z.object({
  work_ref: z.custom<WorkId>(),
  work_version: z.string(),
  tenant_id: z.custom<TenantId>(),
  workspace_id: z.custom<WorkspaceId>().optional(),
});

export const ExecutionContextSchema = z.object({
  objective: z.string().min(1),
  scope: z.array(z.string()),
  exclusions: z.array(z.string()),
  preconditions: z.array(z.string()),
});

export const AuthorityConstraintsSchema = z.object({
  allowed_actors: z.array(z.string()),
  max_risk_level: z.enum(["low", "medium", "high", "critical"]),
  forbidden_actions: z.array(z.string()),
});

export const AcceptanceContractSchema = z.object({
  criteria: z.array(z.string()),
});

export const EvidenceRequirementsSchema = z.object({
  evidence_registry: z.string(),
  required_evidence: z.array(z.string()),
});

export const AssurancePolicySchema = z.object({
  assurance_policy: z.string(),
  verification_mode: z.string(),
});

export type TaskPackage = {
  package_identity: z.infer<typeof TaskPackageIdentitySchema>;
  work_reference: WorkReference;
  execution_context: z.infer<typeof ExecutionContextSchema>;
  authority_constraints: z.infer<typeof AuthorityConstraintsSchema>;
  acceptance_contract: z.infer<typeof AcceptanceContractSchema>;
  evidence_requirements: z.infer<typeof EvidenceRequirementsSchema>;
  assurance_policy: z.infer<typeof AssurancePolicySchema>;
};

export const TaskPackageSchema: z.ZodType<TaskPackage> = z.object({
  package_identity: TaskPackageIdentitySchema,
  work_reference: WorkReferenceSchema,
  execution_context: ExecutionContextSchema,
  authority_constraints: AuthorityConstraintsSchema,
  acceptance_contract: AcceptanceContractSchema,
  evidence_requirements: EvidenceRequirementsSchema,
  assurance_policy: AssurancePolicySchema,
});