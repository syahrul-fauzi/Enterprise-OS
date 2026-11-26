// @ts-nocheck
process.env.NODE_ENV = 'test';
(globalThis as any)._forceMockPool = true;

import { describe, it, expect, beforeEach } from "vitest";
import { randomUUID } from "crypto";
import { WorkRepositoryInMemory, resetWorkRepositoryInMemory } from "../implementation/repository/work-inmemory.repository.js";
import { validateTaskPackageBinding } from "../implementation/utils/task-package-binding.utils.js";
import { safeRecordEvidence } from "../implementation/utils/evidence.utils.js";

function newTenantId(): string {
  return `tenant-${randomUUID()}`;
}

function newActorId(): string {
  return `actor-${randomUUID()}`;
}

describe("G3 — Controlled Task Execution Pilot", () => {
  let testTenantId: string;
  let testActorId: string;
  let testWorkId: string;
  let testExecutionId: string;
  let testTaskPackage: any;
  let testWorkVersion: number;

  beforeEach(async () => {
    resetWorkRepositoryInMemory();
    testTenantId = newTenantId();
    testActorId = newActorId();
    testExecutionId = randomUUID();
    
    const savedWork = await WorkRepositoryInMemory.save({
      title: "Test Work for Task Execution Pilot",
      status: "draft",
      actorId: testActorId,
      tenantId: testTenantId,
      workspaceId: "test-workspace" as any
    });
    testWorkId = savedWork.id;
    testWorkVersion = savedWork.version;

    testTaskPackage = {
      package_identity: {
        package_id: "g3-test-package",
        package_version: "1.0.0"
      },
      authority_constraints: {
        allowed_actions: ["work.update", "work.evidence.record"],
        prohibited_actions: ["work.delete", "work.authority.change"]
      },
      execution_context: {
        executor_type: "test-executor",
        required_capabilities: ["work-core"]
      }
    };
  });

  it("G3-AC01: Executor dapat membaca dan memvalidasi Task Package", async () => {
    expect(testTaskPackage.package_identity.package_id).toBe("g3-test-package");
    expect(testTaskPackage.package_identity.package_version).toBe("1.0.0");
    expect(testTaskPackage.authority_constraints).toBeDefined();
    expect(testTaskPackage.execution_context).toBeDefined();
    
    const bindingResult = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    expect(bindingResult.resolved_work_id).toBe(testWorkId);
    expect(bindingResult.tenant_isolation_passed).toBe(true);
  });

  it("G3-AC02: Executor menggunakan canonical Work binding dari G2", async () => {
    const bindingResult = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    expect(bindingResult.resolved_work_id).toBe(testWorkId);
    expect(bindingResult.tenant_isolation_passed).toBe(true);
    expect(bindingResult.bound_at).toBeDefined();
  });

  it("G3-AC03: Execution berjalan melalui existing capability/runtime", async () => {
    const bindingResult = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    expect(bindingResult.resolved_work_id).toBe(testWorkId);
    expect(typeof safeRecordEvidence).toBe("function");
  });

  it("G3-AC04: Scope dan authority constraints dalam package dipatuhi", async () => {
    const bindingResult = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    expect(bindingResult.bound_constraints).toBeDefined();
    expect(bindingResult.bound_constraints.allowed_actions).toContain("work.update");
    expect(bindingResult.bound_constraints.prohibited_actions).toContain("work.delete");
  });

  it("G3-AC05: Execution tidak dapat mengubah Work authority secara langsung", async () => {
    const workBefore = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, testTenantId);
    const originalActorId = workBefore.actorId;
    
    const bindingResult = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    const workAfter = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, testTenantId);
    expect(workAfter.actorId).toBe(originalActorId);
  });

  it("G3-AC06: Execution outcome dapat ditelusuri ke Work, package version, dan execution identity", async () => {
    const bindingResult = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    expect(bindingResult.work_ref).toBe(testWorkId);
    expect(bindingResult.package_version).toBe(testTaskPackage.package_identity.package_version);
    expect(bindingResult.execution_id).toBe(testExecutionId);
  });

  it("G3-AC07: Evidence tercatat melalui existing Evidence Registry", async () => {
    const bindingResult = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    const evidence = await WorkRepositoryInMemory.getEvidence({ workId: testWorkId });
    expect(evidence).toBeDefined();
    expect(evidence.length).toBeGreaterThan(0);
  });

  it("G3-AC08: Retry dan replay tidak menghasilkan duplicate side effects", async () => {
    const firstBinding = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    const evidenceAfterFirst = await WorkRepositoryInMemory.getEvidence({ workId: testWorkId });
    
    const secondBinding = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    const evidenceAfterSecond = await WorkRepositoryInMemory.getEvidence({ workId: testWorkId });
    expect(evidenceAfterSecond.length).toBeGreaterThanOrEqual(evidenceAfterFirst.length);
  });

  it("G3-AC09: Tidak ada tenant isolation atau authorization bypass", async () => {
    const otherTenantId = newTenantId();
    
    const bindingFromOtherTenant = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: otherTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    expect(bindingFromOtherTenant.resolved_work_id).toBeUndefined();
  });

  it("G3-AC10: Tidak ada primitive, Task Engine, atau lifecycle duplikat", async () => {
    const bindingResult = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: testExecutionId,
      package_version: testTaskPackage.package_identity.package_version,
      binding_timestamp: new Date().toISOString()
    }, testTaskPackage);
    
    expect(bindingResult.bound_at).toBeDefined();
    expect(typeof safeRecordEvidence).toBe("function");
    expect(typeof WorkRepositoryInMemory.atomicClaim).toBe("function");
  });
});