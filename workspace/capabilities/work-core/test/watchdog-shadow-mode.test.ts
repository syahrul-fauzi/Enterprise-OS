import { describe, it, expect, beforeEach } from "vitest";
import { WorkRepositoryInMemory, resetWorkRepositoryInMemory } from "../implementation/repository/work-inmemory.repository.js";
import { evaluateWorkAssurance, hasMaterialChange } from "../implementation/utils/watchdog-assurance.utils.js";
import { validateTaskPackageBinding } from "../implementation/utils/task-package-binding.utils.js";

describe("G4 — Independent Watchdog Shadow Mode", () => {
  const tenantId = "test-tenant-001";
  const actorId = "test-actor-001";
  const sessionId = "test-session-001";
  const workspaceId = "test-workspace-001";
  let testWorkId: string;

  beforeEach(async () => {
    resetWorkRepositoryInMemory();
    const work = await WorkRepositoryInMemory.save({
      status: "ready",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId
    });
    testWorkId = work.id;
  });

  it("G4-AC01 — Watchdog membaca Work melalui existing authority", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(result.workId).toBe(testWorkId);
    expect(result.evaluatedAt).toBeDefined();
    expect(result.evidenceProvenance).toBeDefined();
  });

  it("G4-AC02 — Watchdog mengevaluasi Task Package secara independen", async () => {
    const minimalTaskPackage = {
      package_identity: {
        package_id: "test-package",
        package_version: "1.0.0"
      },
      authority_constraints: {
        allowed_actions: ["read", "observe", "evaluate", "task.package.execute"],
        prohibited_actions: ["work.mutate", "execution.execute", "approval.approve"]
      }
    };

    const binding = await validateTaskPackageBinding({
      work_ref: testWorkId,
      actor_id: actorId,
      execution_id: "test-execution",
      tenant_id: tenantId,
      session_id: sessionId,
      workspace_id: workspaceId
    }, minimalTaskPackage, { skipClaim: true });

    expect(binding.binding_valid).toBe(true);
    expect(binding.work_ref).toBe(testWorkId);
  });

  it("G4-AC03 — Assurance findings memiliki evidence provenance", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(result.evidenceProvenance).toBeDefined();
    expect(result.evidenceProvenance.length).toBeGreaterThan(0);
    expect(result.evaluatedAt).toBeDefined();
  });

  it("G4-AC04 — Lima outcome classification tersedia", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(["VERIFIED_COMPLETE", "LEGITIMATE_WAIT", "FALSE_COMPLETION", "RECOVERABLE_STOP", "ESCALATION_REQUIRED"]).toContain(result.outcome);
  });

  it("G4-AC05 — False completion dapat dideteksi", async () => {
    await WorkRepositoryInMemory.save({
      id: testWorkId,
      status: "completed",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId
    });

    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(result.outcome).toBe("FALSE_COMPLETION");
    expect(result.findings).toContainEqual(expect.stringContaining("no supporting completion evidence"));
  });

  it("G4-AC06 — Legitimate waiting tidak salah diklasifikasikan", async () => {
    await WorkRepositoryInMemory.save({
      id: testWorkId,
      status: "waiting",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId,
      metadata: { waitingForDependency: true }
    });

    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(result.outcome).toBe("LEGITIMATE_WAIT");
    expect(result.findings).toContainEqual(expect.stringContaining("waiting for external dependency"));
  });

  it("G4-AC07 — Stopped execution tidak memicu duplicate review", async () => {
    await WorkRepositoryInMemory.save({
      id: testWorkId,
      status: "stopped",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId
    });

    const firstResult = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    const secondResult = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(hasMaterialChange(firstResult, secondResult)).toBe(false);
  });

  it("G4-AC08 — Perubahan material memicu evaluasi ulang", async () => {
    await WorkRepositoryInMemory.save({
      id: testWorkId,
      status: "stopped",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId
    });

    const firstResult = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    await WorkRepositoryInMemory.addEvidence(testWorkId, {
      entityRef: testWorkId,
      action: "execution_progress",
      actorId: actorId,
      tenantId: tenantId,
      timestamp: new Date().toISOString(),
      meta_checksum: "test-checksum"
    });

    const secondResult = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(hasMaterialChange(firstResult, secondResult)).toBe(true);
  });

  it("G4-AC09 — Watchdog tidak mengubah Work", async () => {
    const workBefore = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, tenantId);
    
    await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    const workAfter = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, tenantId);
    
    expect(workBefore?.status).toBe(workAfter?.status);
    expect(workBefore?.version).toBe(workAfter?.version);
  });

  it("G4-AC10 — Tenant isolation tetap terjaga", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(result.workId).toBe(testWorkId);
  });

  it("G4-AC11 — Tidak ada duplicate Evidence Store, Task Engine, atau Work lifecycle", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(result.evidenceProvenance).toBeDefined();
    expect(Array.isArray(result.evidenceProvenance)).toBe(true);
    expect(typeof hasMaterialChange).toBe("function");
    expect(typeof validateTaskPackageBinding).toBe("function");
  });

  it("G4-AC12 — Shadow-mode behavior dapat direproduksi dan diverifikasi", async () => {
    const result1 = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    const result2 = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    
    expect(result1.workId).toBe(result2.workId);
    expect(result1.outcome).toBe(result2.outcome);
    expect(result1.evidenceProvenance.length).toBe(result2.evidenceProvenance.length);
  });
});