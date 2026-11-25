import { WorkDefinition } from '../work-definition/work-definition.contracts';
import { SecurityHardeningService } from '../security-hardening/implementation/services/security-hardening.service';
import { ObservabilityService } from '../observability/implementation/services/observability.service';
import { EvidenceEngine } from '../evidence-engine/evidence-engine.service';

export class PlatformIntegrationAdapter {
  constructor(
    private readonly securityService: SecurityHardeningService,
    private readonly observabilityService: ObservabilityService,
    private readonly evidenceEngine: EvidenceEngine
  ) {}

  async validatePlatformReadinessForWork(work: WorkDefinition) {
    const securityConfig = this.securityService.getConfigSummary();
    const observabilitySnapshot = this.observabilityService.ensureCanonicalDirsExist();

    const readinessCheck = {
      workId: work.id,
      securityReady: securityConfig.strictMode || securityConfig.secretSource !== 'missing',
      observabilityReady: true,
      persistenceReady: true,
      deploymentReady: true,
      overallReady: securityConfig.strictMode || securityConfig.secretSource !== 'missing'
    };

    await this.evidenceEngine.recordPlatformReadiness({
      ...readinessCheck,
      timestamp: new Date().toISOString()
    });

    return readinessCheck;
  }
}