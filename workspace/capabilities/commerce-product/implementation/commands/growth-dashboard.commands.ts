import { demandIntakeCommands } from "./demand-intake.commands.js";
import { providerOnboardingCommands } from "./provider-onboarding.commands.js";
import { offerCatalogCommands } from "./offer-catalog.commands.js";
import { commercialPipelineCommands } from "./commercial-pipeline.commands.js";

export const growthDashboardCommands = {
  "growth.dashboard": async (input, context) => {
    const demandList = await demandIntakeCommands["demand.list"]({}, context);
    const providerList = await providerOnboardingCommands["provider.list"]({}, context);
    const offerList = await offerCatalogCommands["offer.list"]({}, context);
    const pipelineList = await commercialPipelineCommands["pipeline.list"]({}, context);

    const allDemands = demandList.demands || [];
    const allProviders = providerList.providers || [];
    const allOffers = offerList.offers || [];
    const allPipelines = pipelineList.pipelines || [];

    const totalDemand = allDemands.length;
    const totalProviders = allProviders.length;
    const totalOffers = allOffers.length;
    const totalPipelines = allPipelines.length;

    const verifiedProviders = allProviders.filter(p => p.verificationStatus === "verified").length;
    const pipelineStatusBreakdown = allPipelines.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});

    const totalEstimatedValue = allOffers.reduce((sum, o) => sum + (o.estimatedPrice || 0), 0);
    const averageMatchScore = allPipelines.length > 0
      ? allPipelines.reduce((sum, p) => sum + (p.matchScore || 0), 0) / allPipelines.length
      : 0;

    return {
      dashboard: {
        summary: {
          totalDemand,
          totalProviders,
          totalOffers,
          totalPipelines,
          verifiedProviders,
          totalEstimatedValue,
          averageMatchScore
        },
        pipelineStatusBreakdown,
        recentActivity: {
          demands: allDemands.slice(-5),
          pipelines: allPipelines.slice(-5)
        },
        unitEconomics: {
          avgPricePerOffer: totalOffers.length > 0 ? totalEstimatedValue / totalOffers.length : 0,
          conversionRate: totalDemand > 0 ? totalPipelines / totalDemand : 0
        }
      },
      faceProjection: {
        view: "growth-dashboard",
        state: "live"
      }
    };
  }
};