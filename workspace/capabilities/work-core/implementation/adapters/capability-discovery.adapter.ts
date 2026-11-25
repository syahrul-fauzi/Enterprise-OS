import { WorkDefinition } from '../work-definition/work-definition.contracts';
import { CapabilityCommandRegistry } from '../capability-command-registry/capability-command-registry.service';
import { EvidenceEngine } from '../evidence-engine/evidence-engine.service';

export class CapabilityDiscoveryAdapter {
  constructor(
    private readonly capabilityRegistry: CapabilityCommandRegistry,
    private readonly evidenceEngine: EvidenceEngine
  ) {}

  async discoverCapabilitiesForWork(work: WorkDefinition) {
    const candidates = await this.capabilityRegistry.list({
      intent: work.intent,
      domain: work.domain,
      context: work.context
    });

    const rankedCandidates = candidates
      .map(capability => ({
        capability,
        matchScore: this.calculateMatchScore(work, capability),
        compatible: this.validateCapabilityCompatibility(work, capability)
      }))
      .filter(c => c.compatible)
      .sort((a, b) => b.matchScore - a.matchScore);

    await this.evidenceEngine.recordDiscovery({
      workId: work.id,
      candidatesFound: candidates.length,
      rankedCandidates: rankedCandidates.map(r => r.capability.id),
      timestamp: new Date().toISOString()
    });

    return rankedCandidates.map(r => r.capability);
  }

  private calculateMatchScore(work: WorkDefinition, capability: any): number {
    let score = 0;
    if (capability.intent === work.intent) score += 50;
    if (capability.domain === work.domain) score += 30;
    if (capability.requiredInputFields?.every((f: string) => work.input?.[f])) score += 20;
    return score;
  }

  private validateCapabilityCompatibility(work: WorkDefinition, capability: any): boolean {
    if (!capability.enabled) return false;
    if (capability.deprecated) return false;
    if (capability.minRequiredWorkVersion && work.version < capability.minRequiredWorkVersion) return false;
    return true;
  }
}