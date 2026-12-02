# UP-16 Identity Mapping Matrix

**Experiment ID:** UP-16  
**Report Date:** 2026-12-02  
**Objective:** Membuktikan bahwa protocol-level identity tidak pernah menggantikan EOS Work authority.

---

## 1. Identity Mapping: MCP 2026-07-28 → EOS

| MCP Field | EOS Field | Mapping Type | Evidence Location | Notes |
|---|---|---|---|---|
| `context.tenantId` | `ExecutionEnvelope.tenantId` | Direct (factory-generated) | [mcp-payload-mapper.ts:45](file:///home/ios-id/eos/workspace/capabilities/connector-ecosystem/implementation/channels/mcp/mcp-payload-mapper.ts#L45-L45) | Dihasilkan menggunakan `createTenantId()` dari `@repo/contracts-core` — tidak diambil dari client input |
| `context.workspaceId` | `ExecutionEnvelope.workspaceId` | Direct (factory-generated) | [mcp-payload-mapper.ts:46](file:///home/ios-id/eos/workspace/capabilities/connector-ecosystem/implementation/channels/mcp/mcp-payload-mapper.ts#L46-L46) | Dihasilkan menggunakan `createWorkspaceId()` — hanya divalidasi dari `context.validatedWorkspaceSession` |
| `context.sessionId` | `ExecutionEnvelope.sessionId` | Direct (factory-generated) | [mcp-payload-mapper.ts:47](file:///home/ios-id/eos/workspace/capabilities/connector-ecosystem/implementation/channels/mcp/mcp-payload-mapper.ts#L47-L47) | Dihasilkan menggunakan `createSessionId()` — tidak ada `Mcp-Session-Id` persisten |
| `context.deviceId` | `ExecutionEnvelope.deviceId` | Direct (factory-generated) | [mcp-payload-mapper.ts:48](file:///home/ios-id/eos/workspace/capabilities/connector-ecosystem/implementation/channels/mcp/mcp-payload-mapper.ts#L48-L48) | Dihasilkan menggunakan `createDeviceId()` dari header request |
| **TIDAK ADA** | `ExecutionEnvelope.logicalWorkId` | Generated per invocation | [mcp-payload-mapper.ts:49](file:///home/ios-id/eos/workspace/capabilities/connector-ecosystem/implementation/channels/mcp/mcp-payload-mapper.ts#L49-L49) | `logicalWorkId` dihasilkan secara independen oleh EOS — **tidak ada field MCP yang memetakan ke sini** |

---

## 2. Identity Isolation Verification

| Claim | Evidence | Status |
|---|---|---|
| Protocol IDs tidak pernah menjadi EOS authority | `logicalWorkId` dihasilkan oleh EOS Work Core, tidak diambil dari input MCP | ✅ PASS |
| Tenant identity hanya berasal dari EOS | `tenantId` divalidasi melalui `security-hardening.authorize` sebelum setiap operasi | ✅ PASS |
| Tidak ada session identity persisten | Semua session ID dihasilkan per request, tidak ada `Mcp-Session-Id` | ✅ PASS |
| ExecutionEnvelope divalidasi schema | Output mapper selalu divalidasi menggunakan `ExecutionEnvelopeSchema.safeParse()` | ✅ PASS |

---

## 3. Identity Mapping: A2A v1.0 → EOS (Proposed)

| A2A Field | EOS Field | Required Mapping | Constraint |
|---|---|---|---|
| `taskId` | **TIDAK ADA MAPPING** | A2A `taskId` harus disimpan sebagai metadata, tidak menggantikan `logicalWorkId` | `logicalWorkId` tetap satu-satunya authority Work identity |
| `contextId` | **TIDAK ADA MAPPING** | A2A `contextId` harus disimpan sebagai grouping hint, tidak menggantikan `sessionId` | `sessionId` tetap dihasilkan oleh EOS |
| `messageId` | Evidence reference | A2A `messageId` dapat disimpan sebagai referensi evidence | Tidak mempengaruhi Work continuity |
| `artifactId` | Artifact reference | A2A `artifactId` dapat disimpan sebagai referensi artifact | Tidak mempengaruhi Work authority |

**Prinsip inti:** External protocol identity adalah metadata, bukan authority. EOS Work identity (`logicalWorkId`) tetap satu-satunya sumber kebenaran continuity.
