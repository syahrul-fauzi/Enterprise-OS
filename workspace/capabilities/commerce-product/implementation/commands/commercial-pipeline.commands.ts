// @ts-nocheck
import { randomUUID } from "crypto";
import { SessionRepositoryInMemory, getSessionRepositoryPostgres } from "../../../identity/implementation/repositories/index.ts";
import {
	safeRecordEvidence
} from "../../../work-core/implementation/utils/index.ts";

const pipelines = new Map();
const sessionRepository = (process.env.NODE_ENV === 'test' || !process.env.POSTGRES_CONNECTION_STRING && !process.env.DATABASE_URL) 
  ? SessionRepositoryInMemory 
  : getSessionRepositoryPostgres();

const CommercialPipelineRepository = {
  async save(pipeline) { pipelines.set(pipeline.id, pipeline); return pipeline; },
  async get(id) { return pipelines.get(id); },
  async listAll() { return Array.from(pipelines.values()); },
  async listByTenant(tenantId) { return Array.from(pipelines.values()).filter(p => p.tenantId === tenantId); }
};

const PIPELINE_STATUSES = {
  lead: "lead",
  matched: "matched",
  quoted: "quoted",
  proposed: "proposed",
  accepted: "accepted",
  rejected: "rejected"
};

const calculatePipelineScore = (demand, providers) => {
  const demandScore = demand.urgency === "high" ? 1.5 : demand.urgency === "medium" ? 1.2 : 1.0;
  const providerScore = providers.length > 0 ? Math.min(providers.length * 0.2, 1.0) : 0;
  return Math.round((demandScore + providerScore) * 50);
};

export const PipelineRepository = CommercialPipelineRepository;

export const commercialPipelineCommands = {
  "pipeline.initiate": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[pipeline.initiate] Invalid or revoked session - authentication violation");
    }

    const pipeline = {
      id: randomUUID(),
      demandId: input.demandId,
      customerId: input.customerId,
      tenantId: context.tenant_id,
      status: PIPELINE_STATUSES.lead,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timeline: [{ status: PIPELINE_STATUSES.lead, timestamp: new Date().toISOString(), reason: "Pipeline initiated from demand" }]
    };
    await CommercialPipelineRepository.save(pipeline);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "pipeline.initiate",
      work_id: `pipeline-${pipeline.id}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { pipelineId: pipeline.id, status: PIPELINE_STATUSES.lead, demandId: input.demandId }
    });
    
    return { 
      pipeline, 
      workId: `pipeline-${pipeline.id}`,
      faceProjection: { view: "pipeline-detail", state: "initiated" }
    };
  },
  "pipeline.match": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[pipeline.match] Invalid or revoked session - authentication violation");
    }

    const pipeline = await CommercialPipelineRepository.get(input.pipelineId);
    if (!pipeline) throw new Error("Pipeline not found");
    if (pipeline.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access pipeline from another tenant");
    const updatedPipeline = {
      ...pipeline,
      status: PIPELINE_STATUSES.matched,
      matchedProviders: input.matchedProviders,
      matchScore: calculatePipelineScore({ urgency: input.urgency || "medium" }, input.matchedProviders),
      updatedAt: new Date().toISOString(),
      timeline: [...pipeline.timeline, { status: PIPELINE_STATUSES.matched, timestamp: new Date().toISOString(), reason: `Matched ${input.matchedProviders?.length || 0} providers` }]
    };
    await CommercialPipelineRepository.save(updatedPipeline);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "pipeline.match",
      work_id: `pipeline-${input.pipelineId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { pipelineId: input.pipelineId, status: PIPELINE_STATUSES.matched, matchedProviders: input.matchedProviders, matchScore: updatedPipeline.matchScore }
    });
    
    return { 
      pipeline: updatedPipeline,
      faceProjection: { view: "pipeline-matching", state: "matched" }
    };
  },
  "pipeline.generateProposal": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[pipeline.generateProposal] Invalid or revoked session - authentication violation");
    }

    const pipeline = await CommercialPipelineRepository.get(input.pipelineId);
    if (!pipeline) throw new Error("Pipeline not found");
    if (pipeline.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access pipeline from another tenant");
    const proposal = {
      id: randomUUID(),
      pipelineId: input.pipelineId,
      offerId: input.offerId,
      providerId: input.providerId,
      totalPrice: input.totalPrice,
      leadTimeDays: input.leadTimeDays,
      terms: input.terms || "Standard terms apply",
      createdAt: new Date().toISOString(),
      status: "draft"
    };
    const updatedPipeline = {
      ...pipeline,
      status: PIPELINE_STATUSES.proposed,
      proposal,
      updatedAt: new Date().toISOString(),
      timeline: [...pipeline.timeline, { status: PIPELINE_STATUSES.proposed, timestamp: new Date().toISOString(), reason: "Proposal generated" }]
    };
    await CommercialPipelineRepository.save(updatedPipeline);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "pipeline.generateProposal",
      work_id: `pipeline-${input.pipelineId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { pipelineId: input.pipelineId, status: PIPELINE_STATUSES.proposed, proposalId: proposal.id, totalPrice: input.totalPrice, leadTimeDays: input.leadTimeDays }
    });
    
    return { 
      pipeline: updatedPipeline, 
      proposal,
      faceProjection: { view: "proposal-detail", state: "generated" }
    };
  },
  "pipeline.list": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[pipeline.list] Invalid or revoked session - authentication violation");
    }

    const tenantPipelines = await CommercialPipelineRepository.listByTenant(context.tenant_id);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "pipeline.list",
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { count: tenantPipelines.length }
    });
    
    return { 
      pipelines: tenantPipelines, 
      count: tenantPipelines.length,
      faceProjection: { view: "pipeline-list", state: "loaded" }
    };
  },
  "pipeline.accept": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[pipeline.accept] Invalid or revoked session - authentication violation");
    }

    const pipeline = await CommercialPipelineRepository.get(input.pipelineId);
    if (!pipeline) throw new Error("Pipeline not found");
    if (pipeline.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access pipeline from another tenant");
    const updatedPipeline = {
      ...pipeline,
      status: PIPELINE_STATUSES.accepted,
      updatedAt: new Date().toISOString(),
      timeline: [...pipeline.timeline, { status: PIPELINE_STATUSES.accepted, timestamp: new Date().toISOString(), reason: input.reason || "Proposal accepted by customer" }]
    };
    await CommercialPipelineRepository.save(updatedPipeline);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "pipeline.accept",
      work_id: `pipeline-${input.pipelineId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { pipelineId: input.pipelineId, status: PIPELINE_STATUSES.accepted, reason: input.reason }
    });
    
    return { 
      pipeline: updatedPipeline,
      faceProjection: { view: "proposal-detail", state: "accepted" }
    };
  },
  "pipeline.reject": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[pipeline.reject] Invalid or revoked session - authentication violation");
    }

    const pipeline = await CommercialPipelineRepository.get(input.pipelineId);
    if (!pipeline) throw new Error("Pipeline not found");
    if (pipeline.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access pipeline from another tenant");
    const defaultReason = "Proposal rejected by customer";
    const updatedPipeline = {
      ...pipeline,
      status: PIPELINE_STATUSES.rejected,
      rejectionReason: input.reason || defaultReason,
      updatedAt: new Date().toISOString(),
      timeline: [...pipeline.timeline, { status: PIPELINE_STATUSES.rejected, timestamp: new Date().toISOString(), reason: input.reason || defaultReason }]
    };
    await CommercialPipelineRepository.save(updatedPipeline);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "pipeline.reject",
      work_id: `pipeline-${input.pipelineId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { pipelineId: input.pipelineId, status: PIPELINE_STATUSES.rejected, reason: input.reason }
    });
    
    return { 
      pipeline: updatedPipeline,
      faceProjection: { view: "proposal-detail", state: "rejected" }
    };
  },

  "pipeline.execute": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[pipeline.execute] Invalid or revoked session - authentication violation");
    }

    const pipeline = await CommercialPipelineRepository.get(input.pipelineId);
    if (!pipeline) throw new Error("Pipeline not found");
    if (pipeline.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access pipeline from another tenant");

    const updatedPipeline = {
      ...pipeline,
      status: "executing",
      timeline: [...pipeline.timeline, { status: "executing", timestamp: new Date().toISOString(), reason: "Controlled execution started" }]
    };
    await CommercialPipelineRepository.save(updatedPipeline);

    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "pipeline.execute",
      work_id: `pipeline-${input.pipelineId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { pipelineId: input.pipelineId, status: "executing" }
    });

    return {
      pipeline: updatedPipeline,
      faceProjection: { view: "execution-tracking", state: "running" }
    };
  },

  "pipeline.recordAcceptance": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[pipeline.recordAcceptance] Invalid or revoked session - authentication violation");
    }

    const pipeline = await CommercialPipelineRepository.get(input.pipelineId);
    if (!pipeline) throw new Error("Pipeline not found");
    if (pipeline.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access pipeline from another tenant");

    const updatedPipeline = {
      ...pipeline,
      status: "completed",
      qualityScore: input.qualityScore,
      customerFeedback: input.customerFeedback,
      timeline: [...pipeline.timeline, { status: "completed", timestamp: new Date().toISOString(), reason: "Customer acceptance recorded" }]
    };
    await CommercialPipelineRepository.save(updatedPipeline);

    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "pipeline.recordAcceptance",
      work_id: `pipeline-${input.pipelineId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { pipelineId: input.pipelineId, status: "completed", qualityScore: input.qualityScore }
    });

    return {
      pipeline: updatedPipeline,
      faceProjection: { view: "pipeline-summary", state: "completed" }
    };
  }
};