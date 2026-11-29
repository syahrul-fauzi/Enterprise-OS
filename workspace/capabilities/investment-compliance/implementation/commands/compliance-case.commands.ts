// @ts-nocheck
import { z } from "zod";
import { getNow } from "../../../../packages/core/kernel/src/time/time.provider.js";
import type { CapabilityCommand } from "../../../../packages/core/kernel/src/types.js";
import {
  getComplianceCaseRepositoryInMemory,
  getComplianceCaseRepositoryPostgres,
  newComplianceCaseId,
  defaultComplianceCasePriority,
  defaultComplianceCaseStatus,
} from "../repository/index.js";
import {
	calculateExecutionFrame,
	safeRecordEvidence,
	safeNotifyWorkspaceListeners,
	buildWorkFaceProjection,
	validateAllBoundaries,
	validateBoundaryAccess
} from "../../../work-core/implementation/utils/index.js";
import {
	createTenantId,
	createWorkspaceId,
	createActorId,
	createSessionId,
	createDeviceId,
	createWorkId
} from "../../../work-core/index.js";
// Import semua type dari work.contracts (canonical source)
import {
	type TenantId,
	type WorkspaceId,
	type ActorId,
	type ActorMetadata,
	type AuthorizationScope,
	type RiskAssessment,
	type WorkFaceProjection,
	type IdentityBoundary,
	type SemanticBoundary,
	type AuthorityBoundary,
	type ExecutionBoundary,
	type EvidenceBoundary,
	type PresentationBoundary,
	type WorkId,
	type ProductNode,
	type HighValueWorkGraphQuery
} from "@repo/contracts-core";
// Import ExecutionEnvelope dari connector-ecosystem contracts (canonical source untuk MCP)
import {
	type ExecutionEnvelope,
	ExecutionEnvelopeSchema,
	workIdSchema,
	deviceIdSchema
} from "../../../connector-ecosystem/implementation/contracts/connector-ecosystem.contracts.js";
// Import repository getters dari canonical work-core entry point
import { getWorkRepositoryPostgres } from "../../../work-core/index.js";
import { SessionRepositoryInMemory, getSessionRepositoryPostgres } from "../../../identity/implementation/repositories/index.js";
import {
	type ComplianceCaseAggregate,
	ComplianceCaseId,
	type ComplianceCaseContextMetadata,
} from "../../contracts/index.js";

// ILC-001: Import capabilityRegistry untuk integrasi createCoreWork (EOS core Work primitive)
async function getCapabilityRegistry() {
  const loaded = await import("../../../../packages/core/kernel/src/index.js");
  return (loaded as { capabilityRegistry?: { invoke?: (...args: unknown[]) => Promise<unknown> } }).capabilityRegistry;
}

const complianceCaseRepository =
  process.env.NODE_ENV === "development"
    ? getComplianceCaseRepositoryInMemory()
    : getComplianceCaseRepositoryPostgres();
const sessionRepository = getSessionRepositoryPostgres();

const CreateComplianceCaseSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(1000).optional(),
  investmentAmount: z.number().positive(),
  sector: z.string().min(2),
  riskRating: z.enum(["low", "medium", "high"]),
  sessionId: z.string().min(1),
  linkedIntentId: z.string().optional(),
  workId: z.string().min(1), // CORE-001: WAJIB link ke core Work primitive ID
  workspaceId: z.string().min(1).optional(),
  actorId: z.string().min(1).optional(),
  tenantId: z.string().min(1).optional(),
});

const createComplianceCase: CapabilityCommand<
  z.infer<typeof CreateComplianceCaseSchema>,
  ComplianceCaseAggregate
> = {
  kind: "command",
  name: "compliance-case.create",
  capability: "investment-compliance",
  version: "1.0.0",
  execute: async (input) => {
    const parsed = CreateComplianceCaseSchema.parse(input);
    const capabilityRegistry = await getCapabilityRegistry();
    
    // Generate Work ID jika belum disediakan
    const workId = parsed.workId || createWorkId(`compliance-${newComplianceCaseId()}`);
    
    // Buat aggregate baru
    const aggregate: ComplianceCaseAggregate = {
      id: newComplianceCaseId(),
      workId,
      title: parsed.title,
      description: parsed.description,
      investmentAmount: parsed.investmentAmount,
      sector: parsed.sector,
      riskRating: parsed.riskRating,
      status: defaultComplianceCaseStatus,
      priority: defaultComplianceCasePriority,
      createdAt: getNow(),
      updatedAt: getNow(),
      sessionId: parsed.sessionId,
      workspaceId: parsed.workspaceId,
      actorId: parsed.actorId,
      tenantId: parsed.tenantId,
    };
    
    // Simpan ke repository
    await complianceCaseRepository.save(aggregate);
    
    // Catat evidence
    await safeRecordEvidence({
      capability: "investment-compliance",
      command: "compliance-case.created",
      work_id: workId,
      actor_id: parsed.actorId || "system",
      tenant_id: parsed.tenantId || "default",
      workspace_id: parsed.workspaceId || "default",
      session_id: parsed.sessionId,
      timestamp: getNow().toISOString(),
      complianceCaseId: aggregate.id,
    });
    
    // Notifikasi workspace listeners
    await safeNotifyWorkspaceListeners({
      workspaceId: parsed.workspaceId || "default",
      eventType: "compliance-case.created",
      payload: aggregate,
    });
    
    return aggregate;
  },
};

export const complianceCaseCommands = {
  createComplianceCase,
};