import { randomUUID } from "crypto";

const pipelines = new Map();
const CommercialPipelineRepository = {
  async save(pipeline) { pipelines.set(pipeline.id, pipeline); return pipeline; },
  async get(id) { return pipelines.get(id); },
  async listAll() { return Array.from(pipelines.values()); }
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
    const pipeline = {
      id: randomUUID(),
      demandId: input.demandId,
      customerId: input.customerId,
      status: PIPELINE_STATUSES.lead,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timeline: [{ status: PIPELINE_STATUSES.lead, timestamp: new Date().toISOString(), reason: "Pipeline initiated from demand" }]
    };
    await CommercialPipelineRepository.save(pipeline);
    return { pipeline, workId: `pipeline-${pipeline.id}` };
  },
  "pipeline.match": async (input, context) => {
    const pipeline = await CommercialPipelineRepository.get(input.pipelineId);
    if (!pipeline) throw new Error("Pipeline not found");
    const updatedPipeline = {
      ...pipeline,
      status: PIPELINE_STATUSES.matched,
      matchedProviders: input.matchedProviders,
      matchScore: calculatePipelineScore({ urgency: input.urgency || "medium" }, input.matchedProviders),
      updatedAt: new Date().toISOString(),
      timeline: [...pipeline.timeline, { status: PIPELINE_STATUSES.matched, timestamp: new Date().toISOString(), reason: `Matched ${input.matchedProviders?.length || 0} providers` }]
    };
    await CommercialPipelineRepository.save(updatedPipeline);
    return { pipeline: updatedPipeline };
  },
  "pipeline.generateProposal": async (input, context) => {
    const pipeline = await CommercialPipelineRepository.get(input.pipelineId);
    if (!pipeline) throw new Error("Pipeline not found");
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
    return { pipeline: updatedPipeline, proposal };
  },
  "pipeline.list": async (input, context) => {
    const allPipelines = await CommercialPipelineRepository.listAll();
    return { pipelines: allPipelines, count: allPipelines.length };
  }
};