// @ts-nocheck
// @ts-nocheck
// Import langsung dari file spesifik untuk menghindari barrel index.js import yang menyebabkan Next.js module not found
// Hanya export yang dibutuhkan golden spine route (session, user, tenant, workspace, membership, intent)
export { getUserRepositoryPostgres } from "./repositories/user.repository.ts";
export { getSessionRepositoryPostgres } from "./repositories/session.repository.ts";
export { getMembershipRepositoryPostgres } from "./repositories/membership.repository.ts";
export { getMembershipRepositoryInMemory, resetMembershipRepositoryInMemory, MembershipRepositoryInMemory } from "./repositories/membership.inmemory.ts";
export { getTenantRepositoryPostgres } from "./repositories/tenant.repository.ts";
export { getWorkspaceRepositoryPostgres } from "./repositories/workspace.repository.ts";
export { getIntentRepositoryPostgres } from "./repositories/intent.repository.ts";
export { initIdentitySchema, getPool, PostgresRepository } from "./repositories/base.repository.ts";
// Pulihkan export yang diperlukan oleh route auth login/signup
export { newSessionId, resetSessionRepository, SessionRepositoryInMemory } from "./repositories/session.inmemory.ts";
export { newUserId } from "./repositories/user.inmemory.ts";
// Re-export semua type/value dari identity.contracts.ts agar bisa diimport dari @repo/contracts-core
export * from "@repo/contracts-core";
// Original barrel exports - pastikan semua command terexport untuk import dari route auth
export * from "./commands/index.ts";
import { passwordService } from "./services/password.service.ts";
export * from "./services/password.service.ts";
// Main capability implementation export (required for StaticRegistry registration)
// Follows EOS canonical export pattern: export service singleton as capability name
export const identity = passwordService;
// Ekspisit export untuk memastikan kompatibilitas dengan import yang ada
export { signupAndSessionCommand, SignupAndSessionInputSchema, ssoSignupFlowCommand, SsoSignupFlowInputSchema } from "./commands/index.ts";