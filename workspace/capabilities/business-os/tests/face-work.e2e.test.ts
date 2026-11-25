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
    result: { domain: 'TODOS', actionId: 'todos.create', parameters: { task: 'Selesaikan laporan mingguan', dueDate: '2026-11-30' } }
  })
};

const mockWorkRegistry = {
  create: vi.fn().mockResolvedValue({ id: 'work-001', intent: 'todos:create', domain: 'TODOS', input: { task: 'Selesaikan laporan mingguan', dueDate: '2026-11-30' } })
};

const mockEvidenceEngine = {
  recordExecution: vi.fn().mockResolvedValue(undefined),
  getByWorkId: vi.fn().mockResolvedValue({ actionId: 'todos.create', companionId: 'companion-001' })
};

const adapter = new FaceWorkAdapter(mockFaceService as any, mockWorkRegistry as any, mockEvidenceEngine as any);

describe('FaceWorkAdapter E2E Journey Test', () => {
  it('should complete full FACE to Work end-to-end journey', async () => {
    const availableActions = await adapter.getAvailableWorkActions('seat-001', 'companion-001');
    expect(availableActions).toBeDefined();
    expect(availableActions.some(a => a.workIntent === 'todos:create')).toBe(true);

    const executionResult = await adapter.executeWorkFromFace('companion-001', 'todos.create', {
      task: 'Selesaikan laporan mingguan',
      dueDate: '2026-11-30'
    });
    expect(executionResult).toBeDefined();
    expect(executionResult.work.id).toBe('work-001');
    expect(executionResult.faceResult.success).toBe(true);

    const evidenceRecord = await mockEvidenceEngine.getByWorkId(executionResult.work.id);
    expect(evidenceRecord).toBeDefined();
    expect(evidenceRecord.actionId).toBe('todos.create');
    expect(evidenceRecord.companionId).toBe('companion-001');
  });
});