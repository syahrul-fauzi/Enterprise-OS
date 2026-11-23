import type { DemandIntake, Provider, Offer, CommercialPipeline, GrowthDashboard } from "./implementation/commands/demand-intake.commands.js";

export interface FaceViewProjection<T> {
  view: T;
  allowedActions: string[];
  visibleFields: string[];
}

export const CustomerViewProjection = {
  demandIntake: (demand: DemandIntake): FaceViewProjection<Partial<DemandIntake>> => ({
    view: {
      demand_id: demand.demand_id,
      tenant_id: demand.tenant_id,
      workspace_id: demand.workspace_id,
      actor_id: demand.actor_id,
      problem_description: demand.problem_description,
      category: demand.category,
      status: demand.status,
      created_at: demand.created_at,
      updated_at: demand.updated_at,
    },
    allowedActions: ["submitDemandIntake", "listDemandIntakes"],
    visibleFields: ["demand_id", "problem_description", "category", "status", "created_at"],
  }),

  offer: (offer: Offer): FaceViewProjection<Partial<Offer>> => ({
    view: {
      offer_id: offer.offer_id,
      tenant_id: offer.tenant_id,
      workspace_id: offer.workspace_id,
      demand_id: offer.demand_id,
      provider_id: offer.provider_id,
      service_type: offer.service_type,
      estimated_cost: offer.estimated_cost,
      lead_time_days: offer.lead_time_days,
      status: offer.status,
      created_at: offer.created_at,
      updated_at: offer.updated_at,
    },
    allowedActions: ["listOffers"],
    visibleFields: ["offer_id", "service_type", "estimated_cost", "lead_time_days", "status"],
  }),

  pipeline: (pipeline: CommercialPipeline): FaceViewProjection<Partial<CommercialPipeline>> => ({
    view: {
      pipeline_id: pipeline.pipeline_id,
      tenant_id: pipeline.tenant_id,
      workspace_id: pipeline.workspace_id,
      demand_id: pipeline.demand_id,
      status: pipeline.status,
      score: pipeline.score,
      created_at: pipeline.created_at,
      updated_at: pipeline.updated_at,
    },
    allowedActions: ["listPipelines"],
    visibleFields: ["pipeline_id", "status", "score", "created_at"],
  }),
};

export const ProviderViewProjection = {
  provider: (provider: Provider): FaceViewProjection<Partial<Provider>> => ({
    view: {
      provider_id: provider.provider_id,
      tenant_id: provider.tenant_id,
      workspace_id: provider.workspace_id,
      actor_id: provider.actor_id,
      name: provider.name,
      capability_profile: provider.capability_profile,
      verification_status: provider.verification_status,
      rating: provider.rating,
      created_at: provider.created_at,
      updated_at: provider.updated_at,
    },
    allowedActions: ["registerProvider", "listProviders"],
    visibleFields: ["provider_id", "name", "capability_profile", "verification_status", "rating"],
  }),

  offer: (offer: Offer): FaceViewProjection<Partial<Offer>> => ({
    view: {
      offer_id: offer.offer_id,
      tenant_id: offer.tenant_id,
      workspace_id: offer.workspace_id,
      demand_id: offer.demand_id,
      provider_id: offer.provider_id,
      service_type: offer.service_type,
      estimated_cost: offer.estimated_cost,
      lead_time_days: offer.lead_time_days,
      status: offer.status,
      created_at: offer.created_at,
      updated_at: offer.updated_at,
    },
    allowedActions: ["createOffer", "listOffers"],
    visibleFields: ["offer_id", "demand_id", "service_type", "estimated_cost", "lead_time_days", "status"],
  }),
};

export const OperatorViewProjection = {
  demandIntake: (demand: DemandIntake): FaceViewProjection<DemandIntake> => ({
    view: demand,
    allowedActions: ["submitDemandIntake", "listDemandIntakes"],
    visibleFields: Object.keys(demand),
  }),

  provider: (provider: Provider): FaceViewProjection<Provider> => ({
    view: provider,
    allowedActions: ["registerProvider", "verifyProvider", "listProviders"],
    visibleFields: Object.keys(provider),
  }),

  offer: (offer: Offer): FaceViewProjection<Offer> => ({
    view: offer,
    allowedActions: ["createOffer", "listOffers"],
    visibleFields: Object.keys(offer),
  }),

  pipeline: (pipeline: CommercialPipeline): FaceViewProjection<CommercialPipeline> => ({
    view: pipeline,
    allowedActions: ["initiatePipeline", "matchPipeline", "listPipelines"],
    visibleFields: Object.keys(pipeline),
  }),

  growthDashboard: (dashboard: GrowthDashboard): FaceViewProjection<GrowthDashboard> => ({
    view: dashboard,
    allowedActions: ["getGrowthDashboard"],
    visibleFields: Object.keys(dashboard),
  }),
};

export const GrowthViewProjection = {
  growthDashboard: (dashboard: GrowthDashboard): FaceViewProjection<GrowthDashboard> => ({
    view: dashboard,
    allowedActions: ["getGrowthDashboard"],
    visibleFields: Object.keys(dashboard),
  }),
};