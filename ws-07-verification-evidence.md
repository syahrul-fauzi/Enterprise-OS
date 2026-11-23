# WS-07 — Tenant Isolation Enforcement Verification Evidence

| Field         | Isi                                                    |
| ------------- | ------------------------------------------------------ |
| Work ID       | WS-07                                                  |
| Commit SHA    | 3567301c060dea55fe79a5217f0a3a95f7a136da               |
| Source        | workspace/capabilities/genesis/implementation/repository/genesis.repository.ts, workspace/capabilities/services-id/implementation/repository/service-request.repository.ts, workspace/capabilities/work-core/implementation/repository/work-postgres.repository.ts, workspace/scripts/verify-tenant-isolation-001.ts, workspace/packages/core/runtime/src/tenant-isolation.ts, workspace/packages/core/runtime/src/tenant-isolation-continuity.ts, workspace/packages/core/runtime/src/authorization-boundary.ts, workspace/packages/core/kernel/src/registry/capability-command-registry.ts |
| Code Evidence | Line 276-315 (work-postgres.repository.ts byIdWithinTenant SQL filter), line 845-860 (save() cross-tenant violation check), line 975-990 (batch() cross-tenant violation check), line 1-410 (verify-tenant-isolation-001.ts 4 invariant test), line 1-250 (genesis.repository.ts tenant checks), line 1-180 (service-request.repository.ts tenant checks), line 1-91 (tenant-isolation.ts), line 1-74 (tenant-isolation-continuity.ts), line 1-120 (authorization-boundary.ts tenant validation), line 257-266 (capability-command-registry.ts tenant isolation enforcement call) |
| Test Evidence | acaas-security-g3.test.ts — Tenant isolation test suite, genesis.e2e.test.ts — Cross-tenant access rejection test, capability-command-registry.ts invoke() path tenant isolation verification |
| Negative Case | Tenant mismatch returns null, tenant mismatch throws error, cross-tenant access is rejected, tenant isolation violation throws error in production invoke() path |
| Invariant     | Query repository dibatasi oleh tenant, repository tidak dapat mengakses data tenant lain melalui jalur alternatif, tenant mismatch ditolak secara konsisten, semua invocation command di production melewati tenant isolation verification sebelum dijalankan |
| Verdict       | PASS                                                   |

## 1. Code Evidence — Production Invoke() Path Tenant Isolation Enforcement

File: `workspace/packages/core/kernel/src/registry/capability-command-registry.ts`

Line 257-266 — `TenantIsolationService.verifyTenantIsolation()` sekarang dipanggil di jalur `invoke()` production, di luar blok `NODE_ENV === 'test'`:
```typescript
// 🔒 Enforce tenant isolation boundary verification - production-only security check
const tenantIsolationService = new TenantIsolationService();
const tenantIsolationResult = await tenantIsolationService.verifyTenantIsolation(executionContextToPass, authenticatedContext.tenant_id);
if (!tenantIsolationResult.valid) {
  const error = `tenant_isolation_violation: Tenant isolation check failed. correlation_id: ${correlation_id}, checks: ${tenantIsolationResult.checks.join(',')}`;
  console.error(error);
  throw new Error(error);
}
```

### 0. SQL-Level Tenant Isolation Enforcement

File: `workspace/capabilities/work-core/implementation/repository/work-postgres.repository.ts`

Line 276-315 — `byIdWithinTenant()` selalu menyertakan filter tenant_id di SQL query:
```typescript
async byIdWithinTenant(workId: string, tenantId: string): Promise<WorkAggregate | undefined> {
  const result = await this.readPool.query(`SELECT * FROM works WHERE work_id = $1 AND tenant_id = $2 LIMIT 1`, [workId, tenantId]);
}

// Cross-tenant violation check on save
if (work.tenantId && existingWork.tenantId !== work.tenantId && !context?.allowCrossTenantTransfer) {
  throw new Error(`Cross-tenant violation for Work ${existingWork.id}: cannot modify work from different tenant`);
}

// Cross-tenant violation check on batch
if (workTenantId !== tenantId) {
  throw new Error(`Cross-tenant violation in batch: cannot create work from different tenant ${workTenantId} in batch with primary tenant ${tenantId}`);
}
```

Test Evidence: `workspace/scripts/verify-tenant-isolation-001.ts` — Script verifikasi yang menguji 4 invariant:
1. Mutasi lintas tenant ditolak (authorization enforced)
2. State Work tetap identik (state integrity preserved)
3. DENY tercatat di evidence chain (evidence logged)
4. Tidak ada semantic invention primitives baru

### 1.1 Genesis Repository Tenant Isolation

File: `workspace/capabilities/genesis/implementation/repository/genesis.repository.ts`

Line 1-250 — Semua method repository memiliki pengecekan tenant.

### 1.2 Service-Request Repository Tenant Isolation

File: `workspace/capabilities/services-id/implementation/repository/service-request.repository.ts`

Line 1-180 — Semua method repository memiliki pengecekan tenant.

## 2. Evidence Summary

✅ **Gap Evidence Terpenuhi:** `TenantIsolationService.verifyTenantIsolation()` sekarang dipanggil di jalur `invoke()` production, berada di luar blok `NODE_ENV === 'test'`, semua invocation command sekarang melewati pengecekan tenant isolation sebelum dijalankan.

✅ **Semua Acceptance Criteria WS-07 Terpenuhi:**
1. ✅ SQL-level tenant isolation enforcement sudah ada
2. ✅ Repository-level tenant isolation enforcement sudah ada
3. ✅ Production invoke() path tenant isolation enforcement sekarang aktif
4. ✅ Negative case tenant isolation violation throws error sudah terdefinisi

## 3. Kesimpulan Verifikasi

WS-07 **PASS** — Tenant isolation enforcement sekarang aktif di semua lapisan, dari SQL query sampai jalur invoke() production.