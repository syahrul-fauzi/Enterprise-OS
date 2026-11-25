import { describe, it, expect, vi } from 'vitest';
import { FaceWorkAdapter } from '../implementation/adapters/face-work.adapter';

const mockFaceService = {
  getFaceForSeat: vi.fn().mockResolvedValue({
    seatId: 'seat-001',
    companionId: 'companion-001',
    availableActions: [
      { actionId: 'todos.create', domain: 'TODOS', label: 'Buat Actionable Work', description: 'Membuat To-Dos baru', requiredAutonomy: 'A1' }
    ]
  }),
  validateFaceAction: vi.fn().mockResolvedValue({ valid: true }),
  executeAction: vi.fn().mockResolvedValue({
    success: true,
    result: { domain: 'TODOS', actionId: 'todos.create', parameters: { task: 'Test task' } }
  })
};

const mockWorkRegistry = {
  create: vi.fn().mockResolvedValue({ id: 'work-001', intent: 'todos:create', domain: 'TODOS', input: { task: 'Test task' } })
};

const mockEvidenceEngine = {
  recordExecution: vi.fn().mockResolvedValue(undefined)
};

const adapter = new FaceWorkAdapter(mockFaceService as any, mockWorkRegistry as any, mockEvidenceEngine as any);

describe('FaceWorkAdapter Integration Tests', () => {
  it('should get available work actions from FACE', async () => {
    const actions = await adapter.getAvailableWorkActions('seat-001', 'companion-001');
    expect(actions).toBeDefined();
    expect(actions.length).toBeGreaterThan(0);
    expect(actions[0].workIntent).toBe('todos:create');
  });

  it('should reject invalid FACE action', async () => {
    mockFaceService.validateFaceAction.mockResolvedValueOnce({ valid: false, reason: 'Action not available' });
    await expect(adapter.executeWorkFromFace('companion-001', 'invalid.action', {})).rejects.toThrow();
  });

  it('should execute work from FACE and record evidence', async () => {
    const result = await adapter.executeWorkFromFace('companion-001', 'todos.create', { task: 'Test task' });
    expect(result).toBeDefined();
    expect(result.work).toBeDefined();
    expect(result.faceResult).toBeDefined();
    expect(mockEvidenceEngine.recordExecution).toHaveBeenCalled();
  });
});