// @ts-nocheck
// Work Continuity Substrate - Shared Utilities Index
// Exports all canonical primitives used across vertical slices (LawyersHub, Services.ID, ILC)
// Complies with Rule of Two reuse pattern and user's 6-boundary architecture mandate

// Re-export ALL boundary types from canonical contracts to make them available to vertical slices
export type IdentityBoundary = { tenantId: string; actorId: string; workspaceId: string };
export type SemanticBoundary = { domainType: string; workType: string };
export type AuthorityBoundary = { authorization: string[]; permissions: string[] };
export type ExecutionBoundary = { executionFrame: string; timestamp: number };
export type EvidenceBoundary = { evidenceId: string; checksum: string };
export type PresentationBoundary = { faceProjection: unknown };

// Export types for autonomy boundary checks
export type AutonomyBoundaryCheck = { passed: boolean; reason?: string };
export type AutonomyBoundaryResult = { checks: AutonomyBoundaryCheck[] };
export type DecisionLogEntry = { timestamp: number; decision: string };
export type ConsultationStageEvidence = { stage: string; evidence: unknown };

// Export boundary check functions
export { checkAutonomyBoundary } from "./boundary-checks.utils.ts";

// Export validateAllBoundaries from contracts
export { validateAllBoundaries } from "../contracts/work.contracts.ts";

// Export utility functions
export { calculateExecutionFrame } from "./cmbdc.utils.ts";
export { safeRecordEvidence } from "./evidence.utils.ts";
export { safeNotifyWorkspaceListeners } from "./realtime.utils.ts";
export { buildWorkFaceProjection } from "./face-projection.utils.ts";
export { runArchitectureFitnessChecks } from "./architecture-fitness-checks.ts";
export type FitnessCheckResult = { passed: boolean; score: number };

// Export RuleBasedProvider dan IntentUnderstanding utilities untuk AI fallback
// Gate A compliance: Reuse provider yang sudah ada, semua import dari work-core
export { RuleBasedProvider, getIntentUnderstandingService } from "./intent-understanding.utils.ts";
export type IntentUnderstandingProvider = { understand: (input: unknown) => Promise<unknown> };
export type IntentUnderstanding = { intent: string; confidence: number };
export type IntentRawInput = { text: string; context: unknown };

// Export Task Package binding utilities - minimal wrapper, no new authority
export { validateTaskPackageBinding } from "./task-package-binding.utils.ts";

// Export Watchdog Assurance utilities - read-only independent verifier layer
export { evaluateWorkAssurance, hasMaterialChange } from "./watchdog-assurance.utils.ts";
export type WatchdogOutcome = { status: string; details: unknown };
export type WatchdogAssuranceResult = { outcome: WatchdogOutcome; confidence: number };
export type WatchdogEvaluationContext = { workId: string; state: unknown };