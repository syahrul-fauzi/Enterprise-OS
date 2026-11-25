// @ts-nocheck: Skip TypeScript checks untuk sementara
import { WorkRepositoryInMemory } from "../repository/work-inmemory.repository.ts";
import { checkAutonomyBoundary } from "./boundary-checks.utils.ts";
import { safeRecordEvidence } from "./evidence.utils.ts";

export async function validateTaskPackageBinding(
  context: {
    work_ref: string;
    tenant_id: string;
    actor_id: string;
    execution_id: string;
    package_version: string;
  },
  taskPackage: any,
  options: { skipClaim?: boolean } = {}
) {
  const errors: string[] = [];
  const warnings: string[] = [];
  let bindingValid = false;
  let tenantIsolationPassed = false;
  let authorizationPassed = false;
  let boundaryCheckPassed = false;
  let evidenceRecorded = false;
  let resolvedWork = null;

  try {
    resolvedWork = await WorkRepositoryInMemory.byIdWithinTenant(context.work_ref, context.tenant_id);
    
    if (!resolvedWork) {
      errors.push(`work_not_found: Work dengan ID ${context.work_ref} tidak ditemukan atau tidak berada dalam tenant ${context.tenant_id}`);
      return {
        binding_valid: false,
        errors,
        warnings
      };
    }

    tenantIsolationPassed = true;

    const boundaryCheck = checkAutonomyBoundary(
      {
        action: "task.package.execute",
        allowed: taskPackage.authority_constraints?.allowed_actions || [],
        prohibited: taskPackage.authority_constraints?.prohibited_actions || []
      },
      context.actor_id,
      {
        govControlId: "EOS-TASK-BINDING-GOV-001",
        measureControlId: "EOS-TASK-BINDING-MEASURE-001"
      }
    );

    if (!boundaryCheck.ok) {
      errors.push(`boundary_violation: ${boundaryCheck.log.reason}`);
    } else {
      boundaryCheckPassed = true;
    }

    if (!options.skipClaim) {
      try {
        const claimedWork = await WorkRepositoryInMemory.atomicClaim(
          context.work_ref,
          context.actor_id,
          context.execution_id,
          resolvedWork.version ?? 0,
          ["draft", "ready"],
          true,
          300000
        );
        authorizationPassed = true;
      } catch (claimError) {
        errors.push(`authorization_failed: ${claimError.message}`);
        console.error("atomicClaim error:", claimError);
      }
    } else {
      authorizationPassed = true;
      warnings.push("claim_skipped: Read-only mode, no claim required");
    }

    try {
      await safeRecordEvidence({
        workspace_id: resolvedWork.workspaceId,
        capability: "work-core",
        command: "task.package.bound",
        work_id: context.work_ref,
        tenant_id: context.tenant_id,
        actor_id: context.actor_id,
        timestamp: new Date().toISOString(),
        sessionId: "task-binding-session",
        metadata: {
          package_id: taskPackage.package_identity.package_id,
          package_version: context.package_version,
          execution_id: context.execution_id,
          tenant_isolation_passed: tenantIsolationPassed,
          authorization_passed: authorizationPassed,
          boundary_check_passed: boundaryCheckPassed
        }
      });
      evidenceRecorded = true;
    } catch (evidenceError) {
      warnings.push(`evidence_recording_warning: ${evidenceError.message}`);
    }

    bindingValid = tenantIsolationPassed && authorizationPassed && boundaryCheckPassed;

    if (resolvedWork.version !== undefined && context.package_version === taskPackage.package_identity.package_version) {
      warnings.push("package_version_independent: Package version terpisah dari Work version, sesuai dengan mandat G2");
    }

  } catch (error) {
    errors.push(`binding_error: ${error.message}`);
  }

  return {
    binding_valid: bindingValid,
    resolved_work_id: context.work_ref,
    work_version: resolvedWork?.version,
    package_version: context.package_version,
    tenant_isolation_passed: tenantIsolationPassed,
    authorization_passed: authorizationPassed,
    boundary_check_passed: boundaryCheckPassed,
    evidence_recorded: evidenceRecorded,
    work_ref: context.work_ref,
    bound_at: new Date().toISOString(),
    bound_constraints: taskPackage.authority_constraints,
    execution_id: context.execution_id,
    errors,
    warnings
  };
}