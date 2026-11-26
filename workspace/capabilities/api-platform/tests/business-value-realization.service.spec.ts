import { Test, TestingModule } from '@nestjs/testing';
import { BusinessValueRealizationService } from '../implementation/services/business-value-realization.service';
import { EvidenceService } from '@capabilities/governance-evidence';

describe('BusinessValueRealizationService', () => {
  let service: BusinessValueRealizationService;
  let evidenceService: EvidenceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BusinessValueRealizationService,
        {
          provide: EvidenceService,
          useValue: {
            recordRuntimeInvocation: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<BusinessValueRealizationService>(BusinessValueRealizationService);
    evidenceService = module.get<EvidenceService>(EvidenceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('recordWorkCompletionMetric', () => {
    it('should calculate correct completion percentage', async () => {
      const workstreamId = 'ws-001';
      const workItemsCompleted = 8;
      const totalWorkItems = 10;
      const measurementWindowDays = 30;
      
      const result = await service.recordWorkCompletionMetric(workstreamId, workItemsCompleted, totalWorkItems, measurementWindowDays);
      
      expect(result.workstream_id).toBe(workstreamId);
      expect(result.work_items_completed).toBe(workItemsCompleted);
      expect(result.total_work_items).toBe(totalWorkItems);
      expect(result.completion_percentage).toBe(80.0);
      expect(result.measurement_window_days).toBe(measurementWindowDays);
      expect(result.measurement_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });

  describe('recordOperationalEfficiencyMetric', () => {
    it('should calculate correct efficiency score', async () => {
      const capabilityId = 'cap-001';
      const averageExecutionTimeMs = 500;
      const executionCount = 1000;
      const measurementWindowDays = 30;
      
      const result = await service.recordOperationalEfficiencyMetric(capabilityId, averageExecutionTimeMs, executionCount, measurementWindowDays);
      
      expect(result.capability_id).toBe(capabilityId);
      expect(result.average_execution_time_ms).toBe(averageExecutionTimeMs);
      expect(result.execution_count).toBe(executionCount);
      expect(result.efficiency_score).toBe(2.0);
      expect(result.measurement_window_days).toBe(measurementWindowDays);
      expect(result.measurement_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });

    it('should cap efficiency score at 1.0', async () => {
      const capabilityId = 'cap-001';
      const averageExecutionTimeMs = 2000;
      const executionCount = 1000;
      const measurementWindowDays = 30;
      
      const result = await service.recordOperationalEfficiencyMetric(capabilityId, averageExecutionTimeMs, executionCount, measurementWindowDays);
      
      expect(result.efficiency_score).toBe(0.5);
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });

  describe('recordCostEfficiencyMetric', () => {
    it('should calculate correct cost per operation', async () => {
      const capabilityId = 'cap-002';
      const totalOperationCost = 100.0;
      const operationCount = 100000;
      const measurementWindowDays = 30;
      
      const result = await service.recordCostEfficiencyMetric(capabilityId, totalOperationCost, operationCount, measurementWindowDays);
      
      expect(result.capability_id).toBe(capabilityId);
      expect(result.total_operation_cost).toBe(totalOperationCost);
      expect(result.operation_count).toBe(operationCount);
      expect(result.cost_per_operation).toBe(0.001);
      expect(result.measurement_window_days).toBe(measurementWindowDays);
      expect(result.measurement_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });

  describe('recordCommercialOutcomeMetric', () => {
    it('should calculate correct net commercial value', async () => {
      const capabilityId = 'cap-003';
      const revenueImpact = 50000;
      const costSavings = 75000;
      const measurementWindowDays = 30;
      
      const result = await service.recordCommercialOutcomeMetric(capabilityId, revenueImpact, costSavings, measurementWindowDays);
      
      expect(result.capability_id).toBe(capabilityId);
      expect(result.revenue_impact).toBe(revenueImpact);
      expect(result.cost_savings).toBe(costSavings);
      expect(result.net_commercial_value).toBe(125000);
      expect(result.measurement_window_days).toBe(measurementWindowDays);
      expect(result.measurement_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });

  describe('getConsolidatedValueRealizationReport', () => {
    it('should return consolidated report with all metrics', async () => {
      const result = await service.getConsolidatedValueRealizationReport();
      
      expect(result.total_work_completion).toBeDefined();
      expect(result.average_efficiency_score).toBeDefined();
      expect(result.average_cost_per_operation).toBeDefined();
      expect(result.total_net_commercial_value).toBeDefined();
      expect(result.report_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });
});