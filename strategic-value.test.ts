// @ts-nocheck
import { test } from 'node:test';
import assert from 'node:assert';
import { getStrategicValueOptimization } from './strategic-value-optimization';

test('Strategic Value Optimization - returns valid recommendations', async () => {
  const result = await getStrategicValueOptimization({});

  assert.equal(result.workId, 'P2.3-STRATEGIC-VALUE-OPTIMIZATION');
  assert.equal(result.userJob, 'Menghasilkan prioritas investasi dan pertumbuhan produk berdasarkan data terverifikasi');
  assert.ok(result.strategicRecommendations);
  assert.ok(result.strategicRecommendations.investmentPriorities);
  assert.ok(result.strategicRecommendations.growthOpportunities);
  assert.ok(result.strategicRecommendations.riskMitigation);
  assert.ok(result.strategicRecommendations.reuseOptimization);
  assert.ok(result.evidence.ok);
});

test('Strategic Value Optimization - filter by priority returns filtered data', async () => {
  const result = await getStrategicValueOptimization({ filter: { priority: 1 } });

  assert.equal(result.strategicRecommendations.investmentPriorities.length, 3);
  assert.equal(result.strategicRecommendations.investmentPriorities[0].priority, 1);
  assert.equal(result.strategicRecommendations.investmentPriorities[0].capability, 'work-core');
});