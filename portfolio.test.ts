// @ts-nocheck
import { test } from 'node:test';
import assert from 'node:assert';
import { getPortfolioIntelligence } from './portfolio-intelligence';

test('Portfolio Intelligence - getIntelligence returns valid data', async () => {
  const result = await getPortfolioIntelligence({});

  assert.equal(result.workId, 'P2.2-PORTFOLIO-INTELLIGENCE');
  assert.equal(result.userJob, 'Membangun satu pandangan ekosistem EOS yang terintegrasi');
  assert.ok(result.portfolioData);
  assert.ok(result.portfolioData.productInventory);
  assert.ok(result.portfolioData.capabilityLeverage);
  assert.ok(result.portfolioData.dependencyRisk);
  assert.ok(result.portfolioData.investmentPriority);
  assert.ok(result.evidence.ok);
});

test('Portfolio Intelligence - filter by capability returns filtered data', async () => {
  const result = await getPortfolioIntelligence({ filter: { capability: 'work-core' } });

  assert.equal(result.portfolioData.capabilityLeverage.length, 1);
  assert.equal(result.portfolioData.capabilityLeverage[0].capability, 'work-core');
  assert.equal(result.portfolioData.dependencyRisk.length, 1);
  assert.equal(result.portfolioData.dependencyRisk[0].capability, 'work-core');
});