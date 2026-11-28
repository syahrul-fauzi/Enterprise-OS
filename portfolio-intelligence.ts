// @ts-nocheck
import { capabilityRegistry } from './capability-registry';
import { PortfolioRepositoryInMemory } from './portfolio-repository';
import { AttributionLedger } from './attribution-ledger';

export async function getPortfolioIntelligence(input: { filter?: { capability?: string, product?: string, risk?: string } }) {
  const workId = 'P2.2-PORTFOLIO-INTELLIGENCE';
  const userJob = 'Membangun satu pandangan ekosistem EOS yang terintegrasi';

  const portfolioData = await PortfolioRepositoryInMemory.getIntelligence(input.filter);

  const evidence = await AttributionLedger.record({
    workId,
    userJob,
    action: 'getPortfolioIntelligence',
    input,
    output: portfolioData,
    ok: true
  });

  return {
    workId,
    userJob,
    portfolioData,
    evidence
  };
}

capabilityRegistry.register('portfolio', 'portfolio.getIntelligence', getPortfolioIntelligence);