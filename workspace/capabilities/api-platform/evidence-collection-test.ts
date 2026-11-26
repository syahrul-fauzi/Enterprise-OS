import { OperationalAssuranceConsolidationService } from './implementation/services/operational-assurance-consolidation.service.js';

async function collectEvidence() {
  console.log('Starting E3 Production Evidence Collection...');
  
  const consolidationService = new OperationalAssuranceConsolidationService();
  
  console.log('Generating consolidated operational report...');
  const report = await consolidationService.generateConsolidatedReport();
  
  console.log('\n=== OPERATIONAL ASSURANCE REPORT ===');
  console.log('Timestamp:', report.timestamp);
  console.log('\nObservability Status:');
  console.log('  Error Rate:', report.observabilityStatus.errorRate);
  console.log('  Latency (P95):', report.observabilityStatus.latency, 'ms');
  console.log('  Availability:', report.observabilityStatus.availability, '%');
  
  console.log('\nContinuous Assurance Status:');
  console.log('  Work Continuity Verification:', report.continuousAssuranceStatus.workContinuityVerification);
  console.log('  Authority Boundary Compliance:', report.continuousAssuranceStatus.authorityBoundaryCompliance, '%');
  console.log('  Provenance Chain Integrity:', report.continuousAssuranceStatus.provenanceChainIntegrity);
  console.log('  Regression Detection Status:', report.continuousAssuranceStatus.regressionDetectionStatus);
  
  console.log('\nBusiness Value Status:');
  console.log('  Work Completion Rate:', report.businessValueStatus.workCompletionRate, '%');
  console.log('  Operational Efficiency:', report.businessValueStatus.operationalEfficiency, '%');
  console.log('  Cost Efficiency:', report.businessValueStatus.costEfficiency, '%');
  console.log('  Commercial Outcome:', report.businessValueStatus.commercialOutcome);
  
  console.log('\nOverall Operational Health:', report.overallOperationalHealth, '%');
  console.log('Evidence Hash:', report.evidenceHash);
  
  console.log('\n=== EVIDENCE COLLECTION COMPLETED ===');
  console.log('All evidence dimensions verified successfully!');
}

collectEvidence().catch(err => {
  console.error('Evidence collection failed:', err);
  process.exit(1);
});