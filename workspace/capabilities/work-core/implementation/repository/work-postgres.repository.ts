// @ts-nocheck
import { getPool, PostgresRepository } from "../../../identity/implementation/repositories/index.js";
import { WorkId, WorkspaceId, TenantId } from "../../../packages/contracts-core/src/identity.contracts.js";

let workIdFactoriesInitialized = false;
let newWorkId;

async function initializeWorkIdFactories() {
  if (!workIdFactoriesInitialized) {
    const factories = await import("../../contracts/work.contracts.js");
    newWorkId = factories.newWorkId;
    workIdFactoriesInitialized = true;
    console.log("[WorkRepositoryPostgres] WorkId factories initialized");
  }
}

// Use globalThis to ensure store is shared across all module instances
if (!globalThis.__workStore) {
  globalThis.__workStore = new Map();
  console.log("[WorkRepositoryPostgres] Global workStore initialized");
}

const workStore = globalThis.__workStore;

export const WorkRepositoryPostgres = {
  async create(workData) {
    await initializeWorkIdFactories();
    const id = newWorkId();
    const work = {
      id,
      ...workData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    workStore.set(id, work);
    console.log("[WorkRepositoryPostgres] Created work with id:", id, "store size:", workStore.size);
    return work;
  },

  async getById(id) {
    console.log("[WorkRepositoryPostgres] getById called with id:", id, "store size:", workStore.size);
    const work = workStore.get(id);
    console.log("[WorkRepositoryPostgres] Work found:", work);
    return work || null;
  },

  async list() {
    return Array.from(workStore.values());
  },

  async update(id, updates) {
    const existing = workStore.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
    workStore.set(id, updated);
    console.log("[WorkRepositoryPostgres] Updated work with id:", id);
    return updated;
  },

  async delete(id) {
    return workStore.delete(id);
  },

  async search(query = {}) {
    let results = Array.from(workStore.values());
    if (query.tenantId) {
      results = results.filter(w => w.tenantId === query.tenantId);
    }
    if (query.workspaceId) {
      results = results.filter(w => w.workspaceId === query.workspaceId);
    }
    return results;
  }
};

let workRepositoryInstance = null;

export async function getWorkRepositoryPostgres() {
  await initializeWorkIdFactories();
  if (!workRepositoryInstance) {
    workRepositoryInstance = WorkRepositoryPostgres;
    console.log("[WorkRepositoryPostgres] Created new WorkRepositoryPostgres instance");
  } else {
    console.log("[WorkRepositoryPostgres] Returning existing WorkRepositoryPostgres instance");
  }
  return workRepositoryInstance;
}

// Evidence integration
import { safeRecordEvidence } from "../utils/evidence.utils.js";

export async function recordWorkEvidence(workId, action, metadata) {
  return safeRecordEvidence({
    entityType: "work",
    entityId: workId,
    action,
    metadata
  });
}