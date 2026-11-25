// @ts-nocheck
import { demandIntakeCommands } from "./demand-intake.commands.ts";
import { providerOnboardingCommands } from "./provider-onboarding.commands.ts";
import { offerCatalogCommands } from "./offer-catalog.commands.ts";
import { commercialPipelineCommands } from "./commercial-pipeline.commands.ts";
import { SessionRepositoryInMemory, getSessionRepositoryPostgres } from "../../../identity/implementation/repositories/index.ts";
import {
	safeRecordEvidence
} from "../../../work-core/implementation/utils/index.ts";

const sessionRepository = (process.env.NODE_ENV === 'test' || !process.env.POSTGRES_CONNECTION_STRING && !process.env.DATABASE_URL) 
  ? SessionRepositoryInMemory 
  : getSessionRepositoryPostgres();

export const growthDashboardCommands = {
  "growth.dashboard": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[growth.dashboard] Invalid or revoked session - authentication violation");
    }

    const demands = await demandIntakeCommands["demand.list"]({}, context);
    const providers = await providerOnboardingCommands["provider.list"]({}, context);
    const offersResult = await offerCatalogCommands["offer.list"]({}, context);
    const offers = offersResult.offers || offersResult;
    const pipelineResult = await commercialPipelineCommands["pipeline.list"]({}, context);
    const pipelines = pipelineResult.pipelines || pipelineResult;

    const totalRevenue = pipelines
      .filter(p => p.status === "completed")
      .reduce((sum, p) => sum + (p.offerPrice || 0), 0);

    const totalEstimatedValue = offers
      .reduce((sum, offer) => sum + (offer.estimatedPrice || 0), 0);

    const conversionRate = pipelines.length > 0 
      ? (pipelines.filter(p => p.status === "completed").length / pipelines.length) * 100 
      : 0;

    return {
      dashboard: {
        summary: {
          totalDemand: demands.length,
          totalProviders: providers.length,
          totalOffers: offers.length,
          totalPipelines: pipelines.length,
          totalRevenue,
          totalEstimatedValue,
          conversionRate,
          averageQualityScore: pipelines
            .filter(p => p.qualityScore)
            .reduce((sum, p) => sum + p.qualityScore, 0) / 
            pipelines.filter(p => p.qualityScore).length || 0
        },
        pipelineStatusBreakdown: {
          lead: pipelines.filter(p => p.status === "lead").length,
          matched: pipelines.filter(p => p.status === "matched").length,
          proposed: pipelines.filter(p => p.status === "proposed").length,
          accepted: pipelines.filter(p => p.status === "accepted").length,
          rejected: pipelines.filter(p => p.status === "rejected").length,
          completed: pipelines.filter(p => p.status === "completed").length
        },
        unitEconomics: {
          avgDealSize: pipelines.filter(p => p.offerPrice).reduce((sum, p) => sum + p.offerPrice, 0) / pipelines.filter(p => p.offerPrice).length || 0,
          projectedMargin: 0.3,
          projectedCAC: 500000,
          projectedLTV: 5000000
        }
      },
      faceProjection: {
        view: "growth-dashboard",
        title: "Business Growth Dashboard",
        metrics: {
          totalDemand: demands.length,
          totalProviders: providers.length,
          totalOffers: offers.length,
          totalPipelines: pipelines.length
        }
      }
    };
  }
};