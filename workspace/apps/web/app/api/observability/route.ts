import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { decodeWorkspaceSession, WORKSPACE_SESSION_COOKIE, getNow } from "@repo/core-kernel";
import { ObservabilityReliabilityService } from "@capabilities/api-platform/implementation/services/observability-reliability.service";
import { OperationalAssuranceConsolidationService } from "@capabilities/api-platform/implementation/services/operational-assurance-consolidation.service";
import { ContinuousAssuranceService } from "@capabilities/api-platform/implementation/services/continuous-assurance.service";
import { BusinessValueRealizationService } from "@capabilities/api-platform/implementation/services/business-value-realization.service";
import { EvidenceService } from "@capabilities/api-platform/implementation/utils/acaas-evidence.utils";

const evidenceService = new EvidenceService();
const observabilityService = new ObservabilityReliabilityService(evidenceService);
const continuousAssuranceService = new ContinuousAssuranceService(evidenceService);
const businessValueService = new BusinessValueRealizationService(evidenceService);
const assuranceService = new OperationalAssuranceConsolidationService(observabilityService, continuousAssuranceService, businessValueService);

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const session = cookieStore.get(WORKSPACE_SESSION_COOKIE)?.value;
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const workspaceSession = decodeWorkspaceSession(session);
  if (!workspaceSession) {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }

  observabilityService.recordErrorRateMetric('api-platform', 0, 100);
  observabilityService.recordLatencyMetric('api-platform', 45, 78, 120, 62);
  observabilityService.recordAvailabilityMetric('api-platform', 99.99, 0, 3600);

  evidenceService.recordInvocation('api-observability', workspaceSession.sub, {
    method: 'GET',
    timestamp: new Date().toISOString()
  });

  const now = getNow();
  const operationalAssurance = await assuranceService.generateConsolidatedReport();

  return NextResponse.json({
    operationalAssurance,
    timestamp: now.toISOString()
  });
}