import { commercialPipelineCommands } from "./commercial-pipeline.commands.js";
import { SessionRepositoryInMemory, getSessionRepositoryPostgres } from "../../../identity/implementation/repositories/index.js";
import {
	safeRecordEvidence
} from "../../../work-core/implementation/utils/index.js";

const sessionRepository = (process.env.NODE_ENV === 'test' || !process.env.POSTGRES_CONNECTION_STRING && !process.env.DATABASE_URL) 
  ? SessionRepositoryInMemory 
  : getSessionRepositoryPostgres();

export const businessIntelligenceCommands = {
  "bi.dashboard": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[bi.dashboard] Invalid or revoked session - authentication violation");
    }

    const pipelineList = await commercialPipelineCommands["pipeline.list"]({}, context);
    const totalPipelines = pipelineList.count;
    const leadCount = pipelineList.pipelines.filter(p => p.status === "lead").length;
    const matchedCount = pipelineList.pipelines.filter(p => p.status === "matched").length;
    const proposedCount = pipelineList.pipelines.filter(p => p.status === "proposed").length;
    const totalPipelineValue = pipelineList.pipelines.reduce((sum, p) => sum + (p.proposal?.totalPrice || 0), 0);
    const avgMatchScore = pipelineList.pipelines.filter(p => p.matchScore).reduce((sum, p) => sum + p.matchScore, 0) / (matchedCount + proposedCount) || 0;
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "bi.dashboard",
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { 
        totalPipelines, 
        leadCount, 
        matchedCount, 
        proposedCount,
        totalPipelineValue
      }
    });
    
    return {
      dashboardGeneratedAt: new Date().toISOString(),
      faceProjection: { view: "bi-dashboard", state: "loaded" },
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
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[bi.forecast] Invalid or revoked session - authentication violation");
    }

    const dashboard = await businessIntelligenceCommands["bi.dashboard"]({}, context);
    const projectedDeals = dashboard.pipelineMetrics.proposedCount * 0.7;
    const projectedRevenue = projectedDeals * dashboard.pipelineMetrics.avgDealSize;
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "bi.forecast",
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { 
        projectedDeals7d: Math.round(projectedDeals),
        projectedRevenue7d: Math.round(projectedRevenue),
        projectedDeals30d: Math.round(projectedDeals * 3),
        projectedRevenue30d: Math.round(projectedRevenue * 3)
      }
    });
    
    return {
      forecastGeneratedAt: new Date().toISOString(),
      faceProjection: { view: "bi-forecast", state: "loaded" },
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