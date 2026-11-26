import { describe, it, expect, beforeEach } from "vitest";
import { WorkRepositoryInMemory, resetWorkRepositoryInMemory } from "../implementation/repository/work-inmemory.repository.js";
import { validateTaskPackageBinding } from "../implementation/utils/task-package-binding.utils.js";
import { newWorkId, newTenantId, newActorId } from "@repo/contracts-core";

describe("Task Package Binding Integration — G2 Acceptance Tests", () => {
  let testTenantId: string;
  let testActorId: string;
  let testWorkId: string;
  let testWorkOtherTenantId: string;

  beforeEach(async () => {
    resetWorkRepositoryInMemory();
    testTenantId = newTenantId();
    testActorId = newActorId();
    testWorkId = (await WorkRepositoryInMemory.save({
      title: "Test Work for Task Package Binding",
      status: "draft",
      actorId: testActorId,
      tenantId: testTenantId,
      workspaceId: "test-workspace" as any
    })).id;
    testWorkOtherTenantId = (await WorkRepositoryInMemory.save({
      title: "Test Work from Other Tenant",
      status: "draft",
      actorId: testActorId,
      tenantId: newTenantId(),
      workspaceId: "test-workspace" as any
    })).id;
  });

  it("G2-AC1: work_ref harus resolve ke canonical Work yang benar-benar ada", async () => {
    const result = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: crypto.randomUUID(),
      package_version: "0.1.0",
      binding_timestamp: new Date().toISOString()
    }, {
      package_identity: { package_id: "test-package", package_version: "0.1.0" },
      authority_constraints: { allowed_actions: [], prohibited_actions: [] }
    });
    expect(result.resolved_work_id).toBe(testWorkId);
    expect(result.tenant_isolation_passed).toBe(true);
  });

  it("G2-AC2: Work dari tenant lain harus ditolak", async () => {
    const result = await validateTaskPackageBinding({
      work_ref: testWorkOtherTenantId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: crypto.randomUUID(),
      package_version: "0.1.0",
      binding_timestamp: new Date().toISOString()
    }, {
      package_identity: { package_id: "test-package", package_version: "0.1.0" },
      authority_constraints: { allowed_actions: [], prohibited_actions: [] }
    });
    expect(result.binding_valid).toBe(false);
    expect(result.errors).toContainEqual(expect.stringContaining("work_not_found"));
  });

  it("G2-AC3: Executor harus melewati existing authorization mechanism", async () => {
    const result = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: crypto.randomUUID(),
      package_version: "0.1.0",
      binding_timestamp: new Date().toISOString()
    }, {
      package_identity: { package_id: "test-package", package_version: "0.1.0" },
      authority_constraints: { allowed_actions: [], prohibited_actions: [] }
    });
    expect(result.authorization_passed).toBe(true);
  });

  it("G2-AC4: Package version tetap independen dari Work version", async () => {
    const result = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: crypto.randomUUID(),
      package_version: "0.1.0",
      binding_timestamp: new Date().toISOString()
    }, {
      package_identity: { package_id: "test-package", package_version: "0.1.0" },
      authority_constraints: { allowed_actions: [], prohibited_actions: [] }
    });
    expect(result.work_version).toBeDefined();
    expect(result.package_version).toBe("0.1.0");
    expect(result.warnings).toContainEqual(expect.stringContaining("package_version_independent"));
  });

  it("G2-AC5: Work identity tidak boleh dibuat atau diubah oleh Task Package", async () => {
    const initialWork = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, testTenantId);
    const result = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: crypto.randomUUID(),
      package_version: "0.1.0",
      binding_timestamp: new Date().toISOString()
    }, {
      package_identity: { package_id: "test-package", package_version: "0.1.0" },
      authority_constraints: { allowed_actions: [], prohibited_actions: [] }
    });
    const finalWork = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, testTenantId);
    expect(finalWork?.id).toBe(initialWork?.id);
    expect(finalWork?.workId).toBe(initialWork?.workId);
  });

  it("G2-AC6: Binding harus dapat ditelusuri melalui evidence yang sudah tersedia", async () => {
    const result = await validateTaskPackageBinding({
      work_ref: testWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: crypto.randomUUID(),
      package_version: "0.1.0",
      binding_timestamp: new Date().toISOString()
    }, {
      package_identity: { package_id: "test-package", package_version: "0.1.0" },
      authority_constraints: { allowed_actions: [], prohibited_actions: [] }
    });
    expect(result.evidence_recorded).toBe(true);
  });

  it("G2-AC7: Tidak boleh ada bypass terhadap Work authority", async () => {
    const invalidWorkId = newWorkId();
    const result = await validateTaskPackageBinding({
      work_ref: invalidWorkId,
      tenant_id: testTenantId,
      actor_id: testActorId,
      execution_id: crypto.randomUUID(),
      package_version: "0.1.0",
      binding_timestamp: new Date().toISOString()
    }, {
      package_identity: { package_id: "test-package", package_version: "0.1.0" },
      authority_constraints: { allowed_actions: [], prohibited_actions: [] }
    });
    expect(result.binding_valid).toBe(false);
  });
});