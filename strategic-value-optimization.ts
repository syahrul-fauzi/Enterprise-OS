// @ts-nocheck
import { capabilityRegistry } from './capability-registry';
import { PortfolioRepositoryInMemory } from './portfolio-repository';
import { AttributionLedger } from './attribution-ledger';

export async function getStrategicValueOptimization(input: { filter?: { priority?: number, capability?: string, product?: string } }) {
  const workId = 'P2.3-STRATEGIC-VALUE-OPTIMIZATION';
  const userJob = 'Menghasilkan prioritas investasi dan pertumbuhan produk berdasarkan data terverifikasi';

  const portfolioData = await PortfolioRepositoryInMemory.getIntelligence();

  const strategicRecommendations = {
    investmentPriorities: portfolioData.investmentPriority,
    growthOpportunities: portfolioData.valueMatrix.filter((item: any) => item.potential === 'TINGGI'),
    riskMitigation: portfolioData.dependencyRisk.filter((item: any) => item.riskScore >= 80),
    reuseOptimization: portfolioData.capabilityLeverage.filter((item: any) => item.usageFrequency < 80)
  };

  const evidence = await AttributionLedger.record({
    workId,
    userJob,
    action: 'getStrategicValueOptimization',
    input,
    output: strategicRecommendations,
    ok: true
  });

  return {
    workId,
    userJob,
    strategicRecommendations,
    evidence
  };
}

capabilityRegistry.register('portfolio', 'portfolio.getStrategicValueOptimization', getStrategicValueOptimization);