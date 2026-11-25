import { WorkDefinition } from '../work-definition/work-definition.contracts';
import { AgentOrchestrationService } from '../agent-orchestration/implementation/services/agent-orchestration.service';
import { EvidenceEngine } from '../evidence-engine/evidence-engine.service';

export class AgentOrchestrationAdapter {
  constructor(
    private readonly orchestrationService: AgentOrchestrationService,
    private readonly evidenceEngine: EvidenceEngine
  ) {}

  async dispatchOrchestrationForWork(work: WorkDefinition) {
    const availablePlans = this.orchestrationService.listPlans();
    const matchingPlan = availablePlans.find(plan => 
      plan.intent === work.intent && plan.domain === work.domain
    );

    if (!matchingPlan) {
      await this.evidenceEngine.recordOrchestrationDispatch({
        workId: work.id,
        status: 'no_matching_plan',
        timestamp: new Date().toISOString()
      });
      return { success: false, reason: 'no_matching_orchestration_plan' };
    }

    const dispatchResult = this.orchestrationService.dispatch({
      planId: matchingPlan.id,
      input: work.input
    });

    await this.evidenceEngine.recordOrchestrationDispatch({
      workId: work.id,
      planId: matchingPlan.id,
      status: dispatchResult.status,
      timestamp: new Date().toISOString()
    });

    return dispatchResult;
  }
}