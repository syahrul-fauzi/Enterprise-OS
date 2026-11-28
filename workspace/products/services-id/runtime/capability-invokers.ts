// @ts-nocheck
/**
 * Services.ID Capability Invokers - Persistent Companion Integration
 * Mengikuti pola yang sama dengan ILC dan Digital Operations untuk konsistensi EOS 360
 */

// Import persistent-companion capability untuk integrasi dengan Services.ID
import { 
  persistentWorkCompanion 
} from "../../../capabilities/persistent-companion/implementation/services/persistent-companion.service.js";

/**
 * Helper untuk attach persistent companion ke pengguna Services.ID
 */
async function attachPersistentCompanion(userId: string, tenantId: string) {
  return persistentWorkCompanion.attachToUser(userId, tenantId);
}

/**
 * Helper untuk track service request dengan persistent companion
 */
async function trackServiceRequest(userId: string, workId: string) {
  return persistentWorkCompanion.trackWork(userId, workId as any);
}

// Export public functions untuk digunakan oleh workflow definition
export {
  attachPersistentCompanion,
  trackServiceRequest
};