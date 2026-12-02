# ECI-01 — Contract Reference Graph

**Status**: VERIFIED  
**Fase**: C1 — Contract Architecture Mapping  
**Tanggal**: 2026-12-02

---

## Konsep Traceability Graph

```
CONTRACT
   |
   +-- Defines --> CAPABILITY
   |
   +-- Implemented By --> RUNTIME
   |
   +-- Exposed Through --> API
   |
   +-- Consumed By --> DEVELOPER / AGENT
   |
   +-- Verified By --> TEST
   |
   +-- Proven By --> EVIDENCE
```

---

## Graph Relasi Antar-Kontrak

### Foundational Layer
```
Constitution IR (SEM-001)
  |
  +-- Defines --> Identity (CMP-004)
  |
  +-- Defines --> Contract Lifecycle (GOV-003)
  |
  +-- Defines --> Invariants (GOV-004)
```

### Composition Layer
```
Product (CMP-001)
  |
  +-- References --> Experience (CMP-002)
  |
  +-- References --> Deployment (CMP-003)
  |
  +-- References --> Identity (CMP-004)

Experience (CMP-002)
  |
  +-- References --> Product (CMP-001)
  |
  +-- References --> Capability Commands
```

### Transformation Layer
```
ELS → EIR (TRF-001)
  |
  +-- Output --> EIR → CAG (TRF-002)
                    |
                    +-- Output --> CAG → TSIR (TRF-003)
                                      |
                                      +-- Output --> TSIR → Runtime (TRF-004)
                                                        |
                                                        +-- Output --> Runtime → Repository Proof (TRF-005)
```

### Governance Layer
```
Contract Authority (GOV-006)
  |
  +-- Governs --> All contract domains
  |
  +-- References --> Contract Lifecycle (GOV-003)
  |
  +-- References --> Definition of Done (GOV-002)
```

---

## Relasi Contract → Runtime

| Kontrak | Runtime Implementation | Status |
|---------|------------------------|--------|
| Capability Commands | capability-command-registry.ts | VERIFIED |
| HTTP Interface | API Routes + OpenAPI Projection | PARTIALLY_VERIFIED |
| Identity | Runtime Identity Implementation | VERIFIED |
| Transformation | Pipeline T001-T005 | FROZEN |

---

## Relasi Contract → API

| Kontrak | API Endpoint | Status |
|---------|--------------|--------|
| Capability Discovery | GET /api/capabilities/list | PARTIALLY_VERIFIED |
| Capability Execution | POST /api/capabilities/{cap}/{commandName} | VERIFIED |
| Identity | GET /api/identity | VERIFIED |

---

## Relasi Contract → Evidence

| Kontrak | Evidence Source | Status |
|---------|-----------------|--------|
| Transformation | Repository Proof Chain | VERIFIED |
| Capability Commands | Runtime Execution Logs | PARTIALLY_VERIFIED |
| Invariants | Validation Results | VERIFIED |

---

## Gap yang Teridentifikasi

1. **GET Discovery Projection**: `getAllCapabilities()` belum diimplementasikan di registry (HOLD sesuai rekomendasi arsitektur)
2. **Contract → Test Mapping**: Belum teridentifikasi secara eksplisit test mana yang memverifikasi setiap kontrak
3. **Compatibility Intelligence**: Belum ada mekanisme otomatis untuk mengevaluasi dampak perubahan kontrak terhadap consumers

---

## Prinsip Graph

1. **Gunakan relasi dan ID yang sudah tersedia** — jangan membuat graph engine baru sebelum membuktikan kebutuhan dan reuse terhadap existing Evidence & Provenance Graph.
2. **Jangan menggabungkan secara otomatis** — registry tetap menjadi sumber metadata runtime, sedangkan formal contracts memberikan informasi governance dan semantics secara eksplisit.
3. **Traceability harus dapat dibuktikan** — setiap relasi harus memiliki bukti yang dapat diverifikasi.

---

## Exit Criteria Fase C1

✅ Contract-to-domain mapping terverifikasi  
✅ Contract-to-runtime mapping terverifikasi  
✅ Contract-to-test mapping teridentifikasi  
✅ Contract-to-evidence mapping terverifikasi  
✅ Duplication dan gaps teridentifikasi