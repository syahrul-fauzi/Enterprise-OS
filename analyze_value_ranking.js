const fs = require('fs');

const archetypeData = JSON.parse(fs.readFileSync('archetype-analysis-results.json', 'utf8'));
const reuseData = JSON.parse(fs.readFileSync('reuse-analysis-results.json', 'utf8'));

const DIMENSIONS = {
  businessValue: { weight: 0.25, name: 'Business Value' },
  executionReadiness: { weight: 0.20, name: 'Execution Readiness' },
  reuseLeverage: { weight: 0.20, name: 'Reuse Leverage' },
  evidenceReadiness: { weight: 0.15, name: 'Evidence & Assurance Readiness' },
  adoptionPotential: { weight: 0.10, name: 'Adoption Potential' },
  riskCost: { weight: 0.10, name: 'Risk & Implementation Cost' }
};

function calculateBusinessValue(capability) {
  let score = 0.0;
  const status = [];
  
  if (capability.hasDefinition && capability.hasImplementation) {
    score += 0.3;
    status.push('Definition + Implementation exists');
  } else if (capability.hasImplementation) {
    score += 0.15;
    status.push('Implementation exists only');
  }
  
  const archetypes = capability.archetypes || [];
  if (archetypes.includes('Domain Capability')) {
    score += 0.3;
    status.push('Domain Capability archetype');
  }
  if (archetypes.includes('Evidence-intensive')) {
    score += 0.2;
    status.push('Evidence-intensive');
  }
  if (archetypes.includes('Agent-assisted')) {
    score += 0.1;
    status.push('Agent-assisted');
  }
  if (archetypes.includes('External-system-dependent')) {
    score += 0.1;
    status.push('Connector ecosystem reach');
  }
  
  return { score: Math.min(score, 1.0), status: status.join('; ') };
}

function calculateExecutionReadiness(capability, reuse) {
  let score = 0.0;
  const status = [];
  
  if (capability.hasDefinition && capability.hasImplementation) {
    score += 0.4;
    status.push('Fully defined + implemented');
  } else if (capability.hasImplementation) {
    score += 0.2;
    status.push('Partially implemented');
  }
  
  const reuseCount = reuse.reuseCount || 0;
  if (reuseCount >= 5) {
    score += 0.4;
    status.push(`Reuse count ${reuseCount} (excellent)`);
  } else if (reuseCount >= 3) {
    score += 0.3;
    status.push(`Reuse count ${reuseCount} (good)`);
  } else if (reuseCount >= 1) {
    score += 0.2;
    status.push(`Reuse count ${reuseCount} (partial)`);
  }
  
  const reuseFound = reuse.reuseFound || [];
  if (reuseFound.includes('Existing executor & Task Package')) {
    score += 0.1;
    status.push('Executor package exists');
  }
  if (reuseFound.includes('FACE & connector ecosystem')) {
    score += 0.1;
    status.push('FACE exposure exists');
  }
  
  return { score: Math.min(score, 1.0), status: status.join('; ') };
}

function calculateReuseLeverage(reuse) {
  let score = 0.0;
  const status = [];
  
  const reuseCount = reuse.reuseCount || 0;
  if (reuseCount >= 6) {
    score += 0.6;
    status.push('All 6 foundation categories reused');
  } else if (reuseCount >= 4) {
    score += 0.5;
    status.push(`${reuseCount} foundation categories reused`);
  } else if (reuseCount >= 2) {
    score += 0.3;
    status.push(`${reuseCount} foundation categories reused`);
  }
  
  const reuseFound = reuse.reuseFound || [];
  const hasExecutor = reuseFound.includes('Existing executor & Task Package');
  const hasFace = reuseFound.includes('FACE & connector ecosystem');
  const hasAuthorization = reuseFound.includes('Authorization & tenant boundaries');
  
  if (hasExecutor) score += 0.15;
  if (hasFace) score += 0.15;
  if (hasAuthorization) score += 0.1;
  
  const systemicReuse = reuseFound.filter(r => 
    r.includes('Work Core') || r.includes('Evidence Registry')
  ).length;
  if (systemicReuse >= 2) {
    score += 0.1;
    status.push('Systemic reuse of core engines');
  }
  
  return { score: Math.min(score, 1.0), status: status.join('; ') };
}

function calculateEvidenceReadiness(capability, reuse) {
  let score = 0.0;
  const status = [];
  
  const archetypes = capability.archetypes || [];
  if (archetypes.includes('Evidence-intensive')) {
    score += 0.4;
    status.push('Evidence-intensive archetype');
  }
  
  const reuseFound = reuse.reuseFound || [];
  if (reuseFound.includes('Evidence Registry')) {
    score += 0.3;
    status.push('Evidence Registry integration exists');
  }
  
  if (capability.hasImplementation) {
    score += 0.2;
    status.push('Implementation exists for test generation');
  }
  
  if (archetypes.includes('Domain Capability')) {
    score += 0.1;
    status.push('Domain capability has evidence contract');
  }
  
  return { score: Math.min(score, 1.0), status: status.join('; ') };
}

function calculateAdoptionPotential(capability, reuse) {
  let score = 0.0;
  const status = [];
  
  const reuseFound = reuse.reuseFound || [];
  if (reuseFound.includes('FACE & connector ecosystem')) {
    score += 0.4;
    status.push('FACE exposure potential confirmed');
  }
  
  const archetypes = capability.archetypes || [];
  if (archetypes.includes('External-system-dependent')) {
    score += 0.3;
    status.push('Connector ecosystem reach');
  }
  
  if (archetypes.includes('Agent-assisted')) {
    score += 0.2;
    status.push('Agent adoption potential');
  }
  
  if (capability.hasDefinition) {
    score += 0.1;
    status.push('Capability definition exists for documentation');
  }
  
  return { score: Math.min(score, 1.0), status: status.join('; ') };
}

function calculateRiskCost(capability, reuse) {
  let score = 0.0;
  const status = [];
  
  const reuseFound = reuse.reuseFound || [];
  const hasAuthorization = reuseFound.includes('Authorization & tenant boundaries');
  
  if (hasAuthorization) {
    score += 0.4;
    status.push('Authorization & tenant boundaries exist');
  }
  
  if (reuse.reuseCount >= 3) {
    score += 0.3;
    status.push('High reuse reduces implementation risk');
  }
  
  if (capability.hasDefinition && capability.hasImplementation) {
    score += 0.2;
    status.push('No new primitive required');
  }
  
  const archetypes = capability.archetypes || [];
  if (!archetypes.includes('Human-approval-intensive')) {
    score += 0.1;
    status.push('No mandatory human approval dependency');
  } else {
    status.push('Human approval dependency present');
  }
  
  return { score: Math.min(score, 1.0), status: status.join('; '), isHighRisk: !hasAuthorization };
}

function classifyPriority(rankScore, dimensionScores) {
  const hardGatesPassed = 
    dimensionScores.riskCost.isHighRisk !== true &&
    dimensionScores.businessValue.score >= 0.3;
  
  if (!hardGatesPassed) return 'BLOCKED';
  
  if (rankScore >= 0.8) return 'HIGH PRIORITY';
  if (rankScore >= 0.6) return 'CONDITIONAL';
  if (rankScore >= 0.4) return 'LOW PRIORITY';
  return 'UNKNOWN';
}

const results = [];

archetypeData.forEach(archetype => {
  const reuse = reuseData.find(r => r.id === archetype.id);
  
  const businessValue = calculateBusinessValue(archetype);
  const executionReadiness = calculateExecutionReadiness(archetype, reuse);
  const reuseLeverage = calculateReuseLeverage(reuse);
  const evidenceReadiness = calculateEvidenceReadiness(archetype, reuse);
  const adoptionPotential = calculateAdoptionPotential(archetype, reuse);
  const riskCost = calculateRiskCost(archetype, reuse);
  
  const rankScore = 
    businessValue.score * DIMENSIONS.businessValue.weight +
    executionReadiness.score * DIMENSIONS.executionReadiness.weight +
    reuseLeverage.score * DIMENSIONS.reuseLeverage.weight +
    evidenceReadiness.score * DIMENSIONS.evidenceReadiness.weight +
    adoptionPotential.score * DIMENSIONS.adoptionPotential.weight +
    riskCost.score * DIMENSIONS.riskCost.weight;
  
  const priority = classifyPriority(rankScore, {
    businessValue,
    executionReadiness,
    reuseLeverage,
    evidenceReadiness,
    adoptionPotential,
    riskCost
  });
  
  results.push({
    id: archetype.id,
    rankScore: parseFloat(rankScore.toFixed(3)),
    priority,
    dimensions: {
      businessValue: { score: businessValue.score, status: businessValue.status },
      executionReadiness: { score: executionReadiness.score, status: executionReadiness.status },
      reuseLeverage: { score: reuseLeverage.score, status: reuseLeverage.status },
      evidenceReadiness: { score: evidenceReadiness.score, status: evidenceReadiness.status },
      adoptionPotential: { score: adoptionPotential.score, status: adoptionPotential.status },
      riskCost: { score: riskCost.score, status: riskCost.status, isHighRisk: riskCost.isHighRisk }
    },
    archetypes: archetype.archetypes,
    reuseCount: reuse.reuseCount,
    reuseFound: reuse.reuseFound
  });
});

results.sort((a, b) => b.rankScore - a.rankScore);

fs.writeFileSync('phase4-ranking-results.json', JSON.stringify(results, null, 2));

console.log('Phase 4 analysis complete. Results written to phase4-ranking-results.json');
console.log('');
console.log('Priority classification summary:');
const summary = {};
results.forEach(r => {
  summary[r.priority] = (summary[r.priority] || 0) + 1;
});
console.log(summary);
console.log('');
console.log('Top 10 candidates:');
results.slice(0, 10).forEach((r, i) => {
  console.log(`${i+1}. ${r.id}: ${r.rankScore} (${r.priority})`);
});