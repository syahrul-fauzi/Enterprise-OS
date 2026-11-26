import { describe, it, expect } from 'vitest';
import { OperationalAssuranceConsolidationService } from '../implementation/services/operational-assurance-consolidation.service.js';

describe('OperationalAssuranceConsolidationService', () => {
  it('should generate a consolidated operational assurance report', async () => {
    const service = new OperationalAssuranceConsolidationService();
    const report = await service.generateConsolidatedReport();
    
    expect(report).toBeDefined();
    expect(report.timestamp).toBeDefined();
    expect(report.observabilityStatus).toBeDefined();
    expect(report.continuousAssuranceStatus).toBeDefined();
    expect(report.businessValueStatus).toBeDefined();
    expect(report.overallOperationalHealth).toBeDefined();
    expect(report.evidenceHash).toBeDefined();
  });

  it('should include valid observability metrics in the report', async () => {
    const service = new OperationalAssuranceConsolidationService();
    const report = await service.generateConsolidatedReport();
    
    expect(report.observabilityStatus.errorRate).toBeGreaterThanOrEqual(0);
    expect(report.observabilityStatus.latency).toBeGreaterThanOrEqual(0);
    expect(report.observabilityStatus.availability).toBeGreaterThanOrEqual(0);
    expect(report.observabilityStatus.availability).toBeLessThanOrEqual(100);
  });

  it('should include valid continuous assurance status in the report', async () => {
    const service = new OperationalAssuranceConsolidationService();
    const report = await service.generateConsolidatedReport();
    
    expect(report.continuousAssuranceStatus.workContinuityVerification).toBeDefined();
    expect(report.continuousAssuranceStatus.authorityBoundaryCompliance).toBeGreaterThanOrEqual(0);
    expect(report.continuousAssuranceStatus.authorityBoundaryCompliance).toBeLessThanOrEqual(100);
    expect(report.continuousAssuranceStatus.provenanceChainIntegrity).toBeDefined();
    expect(report.continuousAssuranceStatus.regressionDetectionStatus).toBeDefined();
  });

  it('should include valid business value metrics in the report', async () => {
    const service = new OperationalAssuranceConsolidationService();
    const report = await service.generateConsolidatedReport();
    
    expect(report.businessValueStatus.workCompletionRate).toBeGreaterThanOrEqual(0);
    expect(report.businessValueStatus.workCompletionRate).toBeLessThanOrEqual(100);
    expect(report.businessValueStatus.operationalEfficiency).toBeGreaterThanOrEqual(0);
    expect(report.businessValueStatus.operationalEfficiency).toBeLessThanOrEqual(100);
    expect(report.businessValueStatus.costEfficiency).toBeDefined();
    expect(report.businessValueStatus.commercialOutcome).toBeDefined();
  });

  it('should calculate overall operational health within valid range', async () => {
    const service = new OperationalAssuranceConsolidationService();
    const report = await service.generateConsolidatedReport();
    
    expect(report.overallOperationalHealth).toBeGreaterThanOrEqual(0);
    expect(report.overallOperationalHealth).toBeLessThanOrEqual(100);
  });

  it('should generate unique evidence hash for each report', async () => {
    const service = new OperationalAssuranceConsolidationService();
    const report1 = await service.generateConsolidatedReport();
    const report2 = await service.generateConsolidatedReport();
    
    expect(report1.evidenceHash).not.toEqual(report2.evidenceHash);
  });
});