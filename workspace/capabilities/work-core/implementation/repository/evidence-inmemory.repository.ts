// @ts-nocheck
import type { EvidenceRecord, EvidenceRecordDetail } from "../../evidence-registry/implementation/contracts/index.js";

interface EvidenceRecordWithPersistence extends EvidenceRecord {
    workId: string;
    actorId: string;
    tenantId: string;
    workspaceId?: string;
    content: string;
    recordType: string;
    metadata?: Record<string, unknown>;
    version?: number;
}

type EvidenceRepositoryInMemory = {
    kind: "in-memory";
    entityName: "EvidenceRecord";
    byId(id: string): Promise<EvidenceRecord | null>;
    list(): Promise<readonly EvidenceRecord[]>;
    save(entity: EvidenceRecord): Promise<EvidenceRecord>;
    listByWorkId(workId: string): Promise<readonly EvidenceRecord[]>;
    listByWorkIds(workIds: string[]): Promise<readonly EvidenceRecord[]>;
    saveEvidence(evidence: Omit<EvidenceRecordWithPersistence, "id" | "createdAt">): Promise<EvidenceRecordDetail>;
};

let store: Map<string, EvidenceRecord & { created_at: string; workId: string; actorId: string; tenantId: string; content: string; recordType: string; metadata?: Record<string, unknown>; version?: number }>;

function getStore() {
    if (!(globalThis as any).__EOS_EVIDENCE_STORE__) {
        (globalThis as any).__EOS_EVIDENCE_STORE__ = new Map();
    }
    return (globalThis as any).__EOS_EVIDENCE_STORE__;
}

let instance: EvidenceRepositoryInMemory | null = null;

export function getEvidenceRepositoryInMemory(): EvidenceRepositoryInMemory {
    if (!instance) {
        store = getStore();
        instance = {
            kind: "in-memory",
            entityName: "EvidenceRecord",

            async byId(id: string): Promise<EvidenceRecord | null> {
                const record = store.get(id);
                if (!record) return null;
                return {
                    id: record.id,
                    name: record.name,
                    kind: record.kind,
                    scope: record.scope,
                    path: record.path,
                    workspace_id: record.workspace_id,
                    tenant_id: record.tenant_id,
                    created_at: record.created_at,
                    content: record.content,
                    metadata: record.metadata
                } as EvidenceRecord;
            },

            async list(): Promise<readonly EvidenceRecord[]> {
                return Array.from(store.values()).map(record => ({
                    id: record.id,
                    name: record.name,
                    kind: record.kind,
                    scope: record.scope,
                    path: record.path,
                    workspace_id: record.workspace_id,
                    tenant_id: record.tenant_id,
                    created_at: record.created_at,
                    content: record.content,
                    metadata: record.metadata
                } as EvidenceRecord));
            },

            async save(entity: EvidenceRecord): Promise<EvidenceRecord> {
                const existing = store.get(entity.id);
                const updated = {
                    ...existing,
                    ...entity,
                    created_at: existing?.created_at || new Date().toISOString()
                };
                store.set(entity.id, updated);
                return entity;
            },

            async listByWorkId(workId: string): Promise<readonly EvidenceRecord[]> {
                return Array.from(store.values())
                    .filter(record => record.workId === workId)
                    .map(record => ({
                        id: record.id,
                        name: record.name,
                        kind: record.kind,
                        scope: record.scope,
                        path: record.path,
                        workspace_id: record.workspace_id,
                        tenant_id: record.tenant_id,
                        created_at: record.created_at,
                        content: record.content,
                        metadata: record.metadata
                    } as EvidenceRecord));
            },

            async listByWorkIds(workIds: string[]): Promise<readonly EvidenceRecord[]> {
                return Array.from(store.values())
                    .filter(record => workIds.includes(record.workId))
                    .map(record => ({
                        id: record.id,
                        name: record.name,
                        kind: record.kind,
                        scope: record.scope,
                        path: record.path,
                        workspace_id: record.workspace_id,
                        tenant_id: record.tenant_id,
                        created_at: record.created_at,
                        content: record.content,
                        metadata: record.metadata
                    } as EvidenceRecord));
            },

            async saveEvidence(evidence: Omit<EvidenceRecordWithPersistence, "id" | "createdAt"> & { meta_checksum?: string }): Promise<EvidenceRecordDetail> {
                const id = `evidence-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
                const createdAt = new Date().toISOString();
                const record = {
                    id,
                    name: evidence.name || `evidence-${Date.now()}`,
                    kind: evidence.kind || "record",
                    scope: evidence.scope || "requirement",
                    path: evidence.path || `/evidence/${evidence.workId}/${Date.now()}`,
                    workspace_id: evidence.workspaceId,
                    tenant_id: evidence.tenantId,
                    created_at: createdAt,
                    content: evidence.content,
                    workId: evidence.workId,
                    actorId: evidence.actorId,
                    recordType: evidence.recordType,
                    metadata: evidence.metadata,
                    version: evidence.version || 1
                };
                store.set(id, record);
                console.log(`[EvidenceRepositoryInMemory] ✅ saveEvidence success for workId ${evidence.workId}`);
                return {
                    id,
                    created_at: createdAt,
                    ...evidence
                } as EvidenceRecordDetail;
            }
        };
    }
    return instance;
}