import { commercialPipelineCommands } from "./commercial-pipeline.commands.js";

export const businessIntelligenceCommands = {
  "bi.dashboard": async (input, context) => {
    const pipelineList = await commercialPipelineCommands["pipeline.list"]({}, context);
    const totalPipelines = pipelineList.count;
    const leadCount = pipelineList.pipelines.filter(p => p.status === "lead").length;
    const matchedCount = pipelineList.pipelines.filter(p => p.status === "matched").length;
    const proposedCount = pipelineList.pipelines.filter(p => p.status === "proposed").length;
    const totalPipelineValue = pipelineList.pipelines.reduce((sum, p) => sum + (p.proposal?.totalPrice || 0), 0);
    const avgMatchScore = pipelineList.pipelines.filter(p => p.matchScore).reduce((sum, p) => sum + p.matchScore, 0) / (matchedCount + proposedCount) || 0;
    return {
      dashboardGeneratedAt: new Date().toISOString(),
      pipelineMetrics: {
        totalPipelines,
        leadCount,
        matchedCount,
        proposedCount,
        conversionRateToMatched: totalPipelines > 0 ? Math.round((matchedCount + proposedCount) / totalPipelines * 100) : 0,
        conversionRateToProposed: totalPipelines > 0 ? Math.round(proposedCount / totalPipelines * 100) : 0,
        totalPipelineValue,
        avgDealSize: proposedCount > 0 ? Math.round(totalPipelineValue / proposedCount) : 0,
        avgMatchScore: Math.round(avgMatchScore * 100) / 100
      },
      activityMetrics: {
        last24hPipelines: totalPipelines,
        last24hProposals: proposedCount
      }
    };
  },
  "bi.forecast": async (input, context) => {
    const dashboard = await businessIntelligenceCommands["bi.dashboard"]({}, context);
    const projectedDeals = dashboard.pipelineMetrics.proposedCount * 0.7;
    const projectedRevenue = projectedDeals * dashboard.pipelineMetrics.avgDealSize;
    return {
      forecastGeneratedAt: new Date().toISOString(),
      next7Days: {
        projectedDeals: Math.round(projectedDeals),
        projectedRevenue: Math.round(projectedRevenue),
        confidenceLevel: "medium"
      },
      next30Days: {
        projectedDeals: Math.round(projectedDeals * 3),
        projectedRevenue: Math.round(projectedRevenue * 3),
        confidenceLevel: "low"
      }
    };
  }
};