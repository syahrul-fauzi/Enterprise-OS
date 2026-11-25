// @ts-nocheck
// Re-export SEMUA types dari contracts yang dibutuhkan websocket-adapter dan capabilities lain
export type { 
  WorkId, WorkStatus, WorkAggregate, TenantId, ActorId, SessionId, CompositionId,
  DeviceId, DeviceHardwareAbstraction
} from "@repo/contracts-core";

// Re-export SEMUA factory functions dari contracts yang dibutuhkan untuk identity
export { 
  createWorkId, newWorkId, createSessionId, newSessionId, 
  createActorId, newActorId, createDeviceId, newDeviceId,
  createTenantId, newTenantId, createWorkspaceId, newWorkspaceId
} from "@repo/contracts-core";
import { CompositionId } from "../contracts/work.contracts.js";
export { CompositionId };

// Re-export semua repository implementations
export { getWorkRepositoryLazy } from "./repository/work.repository.js";
export { getWorkRepositoryPostgres } from "./repository/work-postgres.repository.js";
export { WorkRepositoryInMemory } from "./repository/work-inmemory.repository.js";

// Fix ReferenceError: Hanya ekspor fungsi getWorkRepositoryLazy, jangan panggil di top-level (karena async)
// Bikin workCore sebagai alias async yang bisa dipanggil oleh caller, bukan inisialisasi top-level
export async function workCore() {
  return await getWorkRepositoryLazy();
}

// Re-export semua utility functions
export { safeRecordEvidence } from "./utils/evidence.utils.js";
// Canonical boundary check implementation (moved from consultation per Gate A requirement)
export { checkAutonomyBoundary } from "./utils/boundary-checks.utils.js";
export type { AutonomyBoundaryCheck, AutonomyBoundaryResult } from "./utils/boundary-checks.types.js";

// Re-export base repository classes dari identity
export { PostgresRepository, initIdentitySchema, getPool } from "@capabilities/identity";
// Re-export identity repositories untuk kompatibilitas import dari work-core (hanya untuk primitif yang belum diekspor via kontrak)
export { getSessionRepositoryPostgres } from "@capabilities/identity";
export { SessionRepositoryInMemory } from "@capabilities/identity";

// Main capability implementation export sudah ada di baris sebelumnya, tidak perlu duplikasi