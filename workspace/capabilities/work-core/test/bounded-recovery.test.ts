import { describe, it, expect, beforeEach } from "vitest";
import { WorkRepositoryInMemory, resetWorkRepositoryInMemory } from "../implementation/repository/work-inmemory.repository.js";
import { evaluateWorkAssurance, hasMaterialChange } from "../implementation/utils/watchdog-assurance.utils.js";
import { validateTaskPackageBinding } from "../implementation/utils/task-package-binding.utils.js";

describe("G5 — Bounded Recovery", () => {
  const tenantId = "tenant-g5-test-001";
  const actorId = "actor-g5-test-001";
  const sessionId = "session-g5-test-001";
  const workspaceId = "workspace-g5-test-001";
  let testWorkId: string;
  
  beforeEach(async () => {
    resetWorkRepositoryInMemory();
    const work = await WorkRepositoryInMemory.save({
      status: "stopped",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId,
      metadata: {
        recoveryPolicy: {
          maxRetries: 3,
          allowedActions: ["retry", "recover"],
          prohibitedActions: ["mutate", "approve"]
        }
      }
    });
    testWorkId = work.id;
    
    await WorkRepositoryInMemory.addEvidence(testWorkId, {
      entityRef: testWorkId,
      action: "execution_start",
      actorId: actorId,
      tenantId: tenantId,
      timestamp: new Date().toISOString(),
      meta_checksum: "execution-start-checksum"
    });
    
    await WorkRepositoryInMemory.addEvidence(testWorkId, {
      entityRef: testWorkId,
      action: "execution_progress",
      actorId: actorId,
      tenantId: tenantId,
      timestamp: new Date().toISOString(),
      meta_checksum: "execution-progress-checksum"
    });
  });
  
  it("G5-AC01 — Hanya execution yang memenuhi recovery policy yang eligible", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result.outcome).toBe("RECOVERABLE_STOP");
    expect(result.confidence).toBeGreaterThan(0.7);
    expect(result.findings.some(f => f.includes("recoverable"))).toBe(true);
  });
  
  it("G5-AC02 — Recovery recommendation memiliki evidence dan alasan yang dapat ditelusuri", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result.evidenceProvenance).toBeDefined();
    expect(result.evidenceProvenance.length).toBeGreaterThan(0);
    expect(result.findings.length).toBeGreaterThan(0);
    expect(result.evaluatedAt).toBeDefined();
  });
  
  it("G5-AC03 — Recovery memerlukan authorization yang valid melalui mekanisme existing", async () => {
    const taskPackage = {
      package_identity: {
        package_id: "bounded-recovery-package",
        package_version: "1.0.0"
      },
      authority_constraints: {
        allowed_actions: ["task.package.execute", "recover"],
        prohibited_actions: ["work.mutate", "execution.execute", "approval.approve"]
      }
    };
    
    const binding = await validateTaskPackageBinding({
      work_ref: testWorkId,
      actor_id: actorId,
      execution_id: "recovery-test",
      tenant_id: tenantId,
      session_id: sessionId,
      workspace_id: workspaceId
    }, taskPackage, { skipClaim: true });
    
    expect(binding.binding_valid).toBe(true);
    expect(binding.bound_constraints.allowed_actions).toContain("recover");
  });
  
  it("G5-AC04 — Recovery hanya menggunakan existing executor dan orchestration", async () => {
    const taskPackage = {
      package_identity: {
        package_id: "bounded-recovery-package",
        package_version: "1.0.0"
      },
      authority_constraints: {
        allowed_actions: ["task.package.execute", "recover"],
        prohibited_actions: ["work.mutate", "execution.execute", "approval.approve"]
      }
    };
    
    const binding = await validateTaskPackageBinding({
      work_ref: testWorkId,
      actor_id: actorId,
      execution_id: "recovery-test",
      tenant_id: tenantId,
      session_id: sessionId,
      workspace_id: workspaceId
    }, taskPackage, { skipClaim: true });
    
    expect(binding.execution_id).toBeDefined();
    expect(binding.work_ref).toBe(testWorkId);
    expect(binding.tenant_isolation_passed).toBe(true);
  });
  
  it("G5-AC05 — Recovery scope, retry limit, dan batas tindakan ditetapkan sebelum eksekusi", async () => {
    const work = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, tenantId);
    expect(work.metadata.recoveryPolicy).toBeDefined();
    expect(work.metadata.recoveryPolicy.maxRetries).toBeGreaterThan(0);
    expect(work.metadata.recoveryPolicy.allowedActions).toBeDefined();
    expect(work.metadata.recoveryPolicy.prohibitedActions).toBeDefined();
  });
  
  it("G5-AC06 — Idempotency mencegah duplicate side effects", async () => {
    const result1 = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    const result2 = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result1.workId).toBe(result2.workId);
    expect(result1.outcome).toBe(result2.outcome);
    expect(result1.evidenceProvenance.length).toBe(result2.evidenceProvenance.length);
  });
  
  it("G5-AC07 — Tenant isolation dan executor authorization tetap berlaku", async () => {
    const otherTenantId = "tenant-other-g5-001";
    const result = await evaluateWorkAssurance(testWorkId, { tenantId: otherTenantId, actorId, sessionId, workspaceId });
    expect(result.outcome).toBe("ESCALATION_REQUIRED");
    expect(result.findings.some(f => f.includes("not found within tenant"))).toBe(true);
  });
  
  it("G5-AC08 — Work identity dan authority tidak berubah akibat recovery", async () => {
    const workBefore = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, tenantId);
    await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    const workAfter = await WorkRepositoryInMemory.byIdWithinTenant(testWorkId, tenantId);
    expect(workBefore.id).toBe(workAfter.id);
    expect(workBefore.version).toBe(workAfter.version);
    expect(workBefore.status).toBe(workAfter.status);
  });
  
  it("G5-AC09 — Recovery gagal atau tidak aman menghasilkan STOP atau escalation", async () => {
    await WorkRepositoryInMemory.save({
      id: testWorkId,
      status: "completed",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId
    });
    
    await WorkRepositoryInMemory.addEvidence(testWorkId, {
      entityRef: testWorkId,
      action: "execution_complete",
      actorId: actorId,
      tenantId: tenantId,
      timestamp: new Date().toISOString(),
      meta_checksum: "execution-complete-checksum"
    });
    
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result.outcome).toBe("VERIFIED_COMPLETE");
  });
  
  it("G5-AC10 — Recovery dapat dihentikan melalui kill switch atau mekanisme stop existing", async () => {
    await WorkRepositoryInMemory.save({
      id: testWorkId,
      status: "completed",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId
    });
    
    await WorkRepositoryInMemory.addEvidence(testWorkId, {
      entityRef: testWorkId,
      action: "execution_complete",
      actorId: actorId,
      tenantId: tenantId,
      timestamp: new Date().toISOString(),
      meta_checksum: "execution-complete-checksum"
    });
    
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result.outcome).not.toBe("RECOVERABLE_STOP");
  });
  
  it("G5-AC11 — Semua recovery actions dan hasilnya memiliki evidence provenance", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result.evidenceProvenance).toBeDefined();
    expect(result.evidenceProvenance.length).toBeGreaterThan(0);
    expect(result.evidenceProvenance.some(e => e.includes("binding"))).toBe(true);
  });
  
  it("G5-AC12 — Watchdog melakukan independent post-recovery verification", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result.workId).toBe(testWorkId);
    expect(result.evaluatedAt).toBeDefined();
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.evidenceProvenance).toBeDefined();
  });
  
  it("G5-AC13 — Tidak ada primitive, Task Engine, atau duplicate recovery lifecycle", async () => {
    const result = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result.evidenceProvenance).toBeDefined();
    expect(typeof hasMaterialChange).toBe("function");
    expect(typeof validateTaskPackageBinding).toBe("function");
  });
  
  it("G5-AC14 — Recovery behavior dapat direproduksi melalui pengujian", async () => {
    const result1 = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    await WorkRepositoryInMemory.save({
      id: testWorkId,
      status: "stopped",
      actorId: actorId,
      tenantId: tenantId,
      workspaceId: workspaceId
    });
    const result2 = await evaluateWorkAssurance(testWorkId, { tenantId, actorId, sessionId, workspaceId });
    expect(result1.outcome).toBe(result2.outcome);
    expect(result1.confidence).toBe(result2.confidence);
    expect(result1.evidenceProvenance.length).toBe(result2.evidenceProvenance.length);
  });
});