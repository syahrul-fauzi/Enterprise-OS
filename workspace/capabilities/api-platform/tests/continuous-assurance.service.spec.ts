import { Test, TestingModule } from '@nestjs/testing';
import { ContinuousAssuranceService } from '../implementation/services/continuous-assurance.service';
import { EvidenceService } from '@capabilities/governance-evidence';

describe('ContinuousAssuranceService', () => {
  let service: ContinuousAssuranceService;
  let evidenceService: EvidenceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContinuousAssuranceService,
        {
          provide: EvidenceService,
          useValue: {
            recordRuntimeInvocation: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<ContinuousAssuranceService>(ContinuousAssuranceService);
    evidenceService = module.get<EvidenceService>(EvidenceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('verifyWorkContinuity', () => {
    it('should return 1.0 confidence when pre and post state hashes match', async () => {
      const workId = 'work-123';
      const preStateHash = 'hash123';
      const postStateHash = 'hash123';
      
      const result = await service.verifyWorkContinuity(workId, preStateHash, postStateHash);
      
      expect(result.work_id).toBe(workId);
      expect(result.pre_state_hash).toBe(preStateHash);
      expect(result.post_state_hash).toBe(postStateHash);
      expect(result.continuity_confidence).toBe(1.0);
      expect(result.verification_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });

    it('should return 0.0 confidence when pre and post state hashes do not match', async () => {
      const workId = 'work-123';
      const preStateHash = 'hash123';
      const postStateHash = 'hash456';
      
      const result = await service.verifyWorkContinuity(workId, preStateHash, postStateHash);
      
      expect(result.continuity_confidence).toBe(0.0);
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });

  describe('verifyAuthorityBoundary', () => {
    it('should return compliant when required and actual authority match', async () => {
      const capabilityId = 'cap-456';
      const requiredAuthority = 'admin';
      const actualAuthority = 'admin';
      
      const result = await service.verifyAuthorityBoundary(capabilityId, requiredAuthority, actualAuthority);
      
      expect(result.capability_id).toBe(capabilityId);
      expect(result.required_authority).toBe(requiredAuthority);
      expect(result.actual_authority).toBe(actualAuthority);
      expect(result.boundary_compliant).toBe(true);
      expect(result.verification_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });

    it('should return non-compliant when required and actual authority do not match', async () => {
      const capabilityId = 'cap-456';
      const requiredAuthority = 'admin';
      const actualAuthority = 'user';
      
      const result = await service.verifyAuthorityBoundary(capabilityId, requiredAuthority, actualAuthority);
      
      expect(result.boundary_compliant).toBe(false);
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });

  describe('verifyProvenanceChain', () => {
    it('should return complete when expected and actual provenance match', async () => {
      const invocationId = 'inv-789';
      const expectedProvenance = ['service-a', 'service-b', 'service-c'];
      const actualProvenance = ['service-a', 'service-b', 'service-c'];
      
      const result = await service.verifyProvenanceChain(invocationId, expectedProvenance, actualProvenance);
      
      expect(result.invocation_id).toBe(invocationId);
      expect(result.expected_provenance).toEqual(expectedProvenance);
      expect(result.actual_provenance).toEqual(actualProvenance);
      expect(result.provenance_complete).toBe(true);
      expect(result.verification_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });

    it('should return incomplete when expected and actual provenance do not match', async () => {
      const invocationId = 'inv-789';
      const expectedProvenance = ['service-a', 'service-b', 'service-c'];
      const actualProvenance = ['service-a', 'service-d'];
      
      const result = await service.verifyProvenanceChain(invocationId, expectedProvenance, actualProvenance);
      
      expect(result.provenance_complete).toBe(false);
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });

  describe('detectRegression', () => {
    it('should detect regression when baseline and current behavior hashes differ', async () => {
      const capabilityId = 'cap-012';
      const baselineHash = 'baseline-hash';
      const currentHash = 'current-hash';
      
      const result = await service.detectRegression(capabilityId, baselineHash, currentHash);
      
      expect(result.capability_id).toBe(capabilityId);
      expect(result.baseline_behavior_hash).toBe(baselineHash);
      expect(result.current_behavior_hash).toBe(currentHash);
      expect(result.regression_detected).toBe(true);
      expect(result.regression_details).toBeDefined();
      expect(result.detection_timestamp_utc).toBeDefined();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });

    it('should not detect regression when baseline and current behavior hashes match', async () => {
      const capabilityId = 'cap-012';
      const baselineHash = 'baseline-hash';
      const currentHash = 'baseline-hash';
      
      const result = await service.detectRegression(capabilityId, baselineHash, currentHash);
      
      expect(result.regression_detected).toBe(false);
      expect(result.regression_details).toBeNull();
      expect(evidenceService.recordRuntimeInvocation).toHaveBeenCalled();
    });
  });
});