import { z } from "zod";
import type { ActorId, TenantId, WorkId } from "./identity.contracts.js";

export type TaskPackageBindingContext = {
  work_ref: WorkId;
  tenant_id: TenantId;
  actor_id: ActorId;
  execution_id: string;
  package_version: string;
  binding_timestamp: string;
};

export const TaskPackageBindingContextSchema: z.ZodType<TaskPackageBindingContext> = z.object({
  work_ref: z.custom<WorkId>(),
  tenant_id: z.custom<TenantId>(),
  actor_id: z.custom<ActorId>(),
  execution_id: z.string().uuid(),
  package_version: z.string(),
  binding_timestamp: z.string().datetime()
});

export const TaskPackageBindingResultSchema = z.object({
  binding_valid: z.boolean(),
  resolved_work_id: z.custom<WorkId>().optional(),
  work_version: z.number().int().positive().optional(),
  package_version: z.string(),
  tenant_isolation_passed: z.boolean().optional(),
  authorization_passed: z.boolean().optional(),
  boundary_check_passed: z.boolean().optional(),
  evidence_recorded: z.boolean().optional(),
  errors: z.array(z.string()).optional(),
  warnings: z.array(z.string()).optional()
});

export type TaskPackageBindingResult = z.infer<typeof TaskPackageBindingResultSchema>;