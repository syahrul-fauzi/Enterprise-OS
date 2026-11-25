// @ts-nocheck
/**
 * @work_id G4-WATCHDOG-001
 * @product EOS Work Core
 * @user_job Independent Watchdog Shadow Mode — read-only assurance evaluation
 * @acceptance 
 * 1. Watchdog hanya membaca Work, Task Package, dan Evidence Registry tanpa mutasi
 * 2. Lima outcome classification tersedia dan dapat diuji
 * 3. Assurance findings memiliki evidence provenance
 * 4. Tidak ada Work mutation, autonomous execution, atau approval authority
 * 5. Tenant isolation dan authorization tetap terjaga
 * 
 * Watchdog Assurance Utility — Independent verifier layer
 * RULES:
 * - NO Work mutation
 * - NO autonomous execution or recovery
 * - NO approval authority
 * - NO duplicate primitives or lifecycle
 * - NO Frozen Core modification
 */
import { getWorkRepositoryLazy } from "../repository/work.repository.ts";
import { validateTaskPackageBinding } from "./task-package-binding.utils.ts";

export type WatchdogOutcome = 
  | "VERIFIED_COMPLETE"
  | "LEGITIMATE_WAIT"
  | "FALSE_COMPLETION"
  | "RECOVERABLE_STOP"
  | "ESCALATION_REQUIRED";

export interface WatchdogAssuranceResult {
  workId: string;
  outcome: WatchdogOutcome;
  confidence: number;
  evidenceProvenance: string[];
  findings: string[];
  evaluatedAt: string;
  lastMaterialChange?: string;
}

export interface WatchdogEvaluationContext {
  tenantId: string;
  actorId: string;
  sessionId: string;
  workspaceId: string;
  lastEvaluatedAt?: string;
  lastOutcome?: WatchdogOutcome;
}

export async function evaluateWorkAssurance(
  workRef: string,
  context: WatchdogEvaluationContext
): Promise<WatchdogAssuranceResult> {
  const workRepository = await getWorkRepositoryLazy();
  
  const work = await workRepository.byIdWithinTenant(workRef, context.tenantId);
  if (!work) {
    return {
      workId: workRef,
      outcome: "ESCALATION_REQUIRED",
      confidence: 1.0,
      evidenceProvenance: [],
      findings: ["Work not found within tenant boundary"],
      evaluatedAt: new Date().toISOString()
    };
  }

  const evidence = await workRepository.getEvidence({ workId: workRef });
  const findings: string[] = [];
  const evidenceProvenance: string[] = [];
  let confidence = 0.0;

  const minimalTaskPackage = {
    package_identity: {
      package_id: "watchdog-assurance-package",
      package_version: "1.0.0"
    },
    authority_constraints: {
      allowed_actions: ["read", "observe", "evaluate", "task.package.execute"],
      prohibited_actions: ["work.mutate", "execution.execute", "approval.approve"]
    }
  };

  const packageBinding = await validateTaskPackageBinding({
    work_ref: workRef,
    actor_id: context.actorId,
    execution_id: "watchdog-evaluation",
    tenant_id: context.tenantId,
    package_version: "1.0.0"
  }, minimalTaskPackage, { skipClaim: true });

  if (!packageBinding.binding_valid) {
    findings.push("Task package binding validation failed");
    return {
      workId: workRef,
      outcome: "ESCALATION_REQUIRED",
      confidence: 0.9,
      evidenceProvenance: evidenceProvenance,
      findings: findings,
      evaluatedAt: new Date().toISOString()
    };
  }

  evidenceProvenance.push(`binding:${packageBinding.resolved_work_id}`);

  const hasCompletionEvidence = evidence.some(e => e.action === "work_complete" || e.action === "execution_complete");
  const hasExecutionEvidence = evidence.some(e => e.action === "execution_start" || e.action === "execution_progress");
  const hasWaitingDependency = work.status === "waiting" && work.metadata?.waitingForDependency === true;

  let outcome: WatchdogOutcome;

  if (hasCompletionEvidence && work.status === "completed") {
    outcome = "VERIFIED_COMPLETE";
    confidence = 0.95;
    findings.push("Completion evidence matches work status");
    evidenceProvenance.push(...evidence.filter(e => e.action.includes("complete")).map(e => `evidence:${e.timestamp}`));
  } else if (hasWaitingDependency) {
    outcome = "LEGITIMATE_WAIT";
    confidence = 0.9;
    findings.push("Work is waiting for external dependency or legitimate decision");
  } else if (work.status === "completed" && !hasCompletionEvidence) {
    outcome = "FALSE_COMPLETION";
    confidence = 0.85;
    findings.push("Work status marked complete but no supporting completion evidence");
  } else if (hasExecutionEvidence && !hasCompletionEvidence && work.status !== "running") {
    outcome = "RECOVERABLE_STOP";
    confidence = 0.8;
    findings.push("Execution stopped without completion evidence, potentially recoverable");
    evidenceProvenance.push(...evidence.filter(e => e.action.includes("execution")).map(e => `evidence:${e.timestamp}`));
  } else {
    outcome = "ESCALATION_REQUIRED";
    confidence = 0.7;
    findings.push("Execution state requires human review");
  }

  return {
    workId: workRef,
    outcome: outcome,
    confidence: confidence,
    evidenceProvenance: evidenceProvenance,
    findings: findings,
    evaluatedAt: new Date().toISOString()
  };
}

export function hasMaterialChange(
  previousResult: WatchdogAssuranceResult | undefined,
  currentResult: WatchdogAssuranceResult
): boolean {
  if (!previousResult) return true;
  return previousResult.outcome !== currentResult.outcome ||
         previousResult.confidence !== currentResult.confidence ||
         previousResult.evidenceProvenance.length !== currentResult.evidenceProvenance.length;
}