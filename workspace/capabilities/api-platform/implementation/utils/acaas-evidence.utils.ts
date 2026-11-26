// @ts-nocheck
// ACaaS-COMMERCIAL-001: Wrapper untuk canonical safeRecordEvidence dari work-core (tidak lagi local copy)
// Gate A requirement: hapus semua duplikat safeRecordEvidence, gunakan canonical dari work-core
import type { WorkspaceId, EvidenceBoundary } from "@repo/contracts-core";
import { validateBoundaryAccess } from "@repo/contracts-core";
import { safeRecordEvidence } from "@capabilities/work-core/implementation/utils/evidence.utils.js";

export class EvidenceService {
  async recordRuntimeInvocation(payload: {
    service: string;
    method: string;
    timestamp: string;
    evidenceHash: string;
  }): Promise<{ readonly ok: boolean }> {
    try {
      return await safeRecordEvidence({
        workspace_id: 'default' as WorkspaceId,
        capability: payload.service,
        command: payload.method,
        work_id: `invocation-${payload.timestamp}`,
        tenant_id: 'default',
        actor_id: 'system',
        timestamp: payload.timestamp,
        sessionId: `session-${payload.timestamp}`,
        evidenceHash: payload.evidenceHash
      });
    } catch (_e) {
      console.warn(`[EVIDENCE] Failed to record runtime invocation: ${(_e as Error).message}`);
      return { ok: false };
    }
  }

  generateEvidenceHash(payload: unknown): string {
    return `hash-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  }
}

export async function safeRecordEvidenceACaaS(payload: {
  workspace_id: WorkspaceId; // Wajib sesuai EOS MASTER EVIDENCE REQUIREMENT
  capability: string;
  command: string;
  work_id: string;
  tenant_id: string;
  actor_id: string;
  timestamp: string;
  sessionId: string; // Wajib sesuai kontrak canonical safeRecordEvidence
  [key: string]: unknown;
}): Promise<{ readonly ok: boolean }> {
  try {
    // 1. Validate EvidenceBoundary compliance sebelum memproses payload (spesifik untuk ACAAS boundary)
    // acaas adalah capability di bawah business-os, dan evidence adalah bagian dari work-core
    const hasValidAccess = validateBoundaryAccess("business-os", "work-core");
    if (!hasValidAccess) {
      throw new Error("[ACAAS-EVIDENCE] Invalid domain access: business-os cannot access work-core (violates boundary rules)");
    }

    // 2. Panggil canonical safeRecordEvidence dari work-core - semua logika SHA-256, fallback, dan durability sudah terhandle
    return await safeRecordEvidence(payload);
  } catch (_e) {
    console.warn(`[ACAAS-EVIDENCE] Failed to record evidence via canonical work-core implementation: ${(_e as Error).message}`);
    return { ok: false };
  }
}