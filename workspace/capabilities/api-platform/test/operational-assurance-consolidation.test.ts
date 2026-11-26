import { describe, it, expect, beforeEach } from 'vitest';
import { OperationalAssuranceConsolidationService } from '../implementation/services/operational-assurance-consolidation.service.js';

describe('OperationalAssuranceConsolidationService', () => {
  let service: OperationalAssuranceConsolidationService;

  beforeEach(() => {
    service = new OperationalAssuranceConsolidationService();
  });

  it('should initialize correctly', () => {
    expect(service).toBeInstanceOf(OperationalAssuranceConsolidationService);
  });

  it('should generate consolidated operational assurance report', async () => {
    const report = await service.generateConsolidatedReport();
    
    expect(report).toBeDefined();
    expect(report.timestamp).toBeDefined();
    expect(report.observabilityStatus).toBeDefined();
    expect(report.continuousAssuranceStatus).toBeDefined();
    expect(report.businessValueStatus).toBeDefined();
    expect(report.overallOperationalHealth).toBeGreaterThanOrEqual(0);
    expect(report.overallOperationalHealth).toBeLessThanOrEqual(100);
    expect(report.evidenceHash).toBeDefined();
  });

  it('should include valid observability metrics in report', async () => {
    const report = await service.generateConsolidatedReport();
    
    expect(report.observabilityStatus.errorRate).toBeGreaterThanOrEqual(0);
    expect(report.observabilityStatus.availability).toBeGreaterThanOrEqual(0);
    expect(report.observabilityStatus.availability).toBeLessThanOrEqual(100);
  });

  it('should include valid continuous assurance status in report', async () => {
    const report = await service.generateConsolidatedReport();
    
    expect(typeof report.continuousAssuranceStatus.workContinuityVerification).toBe('boolean');
    expect(report.continuousAssuranceStatus.authorityBoundaryCompliance).toBeGreaterThanOrEqual(0);
    expect(report.continuousAssuranceStatus.authorityBoundaryCompliance).toBeLessThanOrEqual(100);
    expect(typeof report.continuousAssuranceStatus.provenanceChainIntegrity).toBe('boolean');
  });

  it('should include valid business value metrics in report', async () => {
    const report = await service.generateConsolidatedReport();
    
    expect(report.businessValueStatus.workCompletionRate).toBeGreaterThanOrEqual(0);
    expect(report.businessValueStatus.workCompletionRate).toBeLessThanOrEqual(100);
    expect(report.businessValueStatus.operationalEfficiency).toBeGreaterThanOrEqual(0);
    expect(report.businessValueStatus.operationalEfficiency).toBeLessThanOrEqual(100);
  });

  it('should generate unique evidence hash for each report', async () => {
    const report1 = await service.generateConsolidatedReport();
    const report2 = await service.generateConsolidatedReport();
    
    expect(report1.evidenceHash).toBeDefined();
    expect(report2.evidenceHash).toBeDefined();
    expect(report1.evidenceHash).not.toBe(report2.evidenceHash);
  });
});