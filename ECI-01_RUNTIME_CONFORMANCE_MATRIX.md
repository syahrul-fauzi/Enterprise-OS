# ECI-01 — Runtime Conformance Matrix

**Status**: PARTIALLY_VERIFIED  
**Fase**: C1 — Contract Architecture Mapping  
**Tanggal**: 2026-12-02

---

## Prinsip Dasar

Tiga hal yang harus dibedakan secara jelas:
1. **Contract Authority** — kontrak mana yang secara resmi menentukan aturan
2. **Runtime Implementation** — implementasi yang menjalankan aturan tersebut
3. **Contract Conformance Evidence** — bukti bahwa implementasi benar-benar memenuhi kontrak

Ketiganya harus terhubung, tetapi tidak boleh dianggap identik.

---

## Matrix Konformasi Runtime

| Domain Kontrak | Authority Utama | Runtime Implementation | Status Konformasi | Evidence |
|----------------|-----------------|------------------------|-------------------|----------|
| Constitution / Core | EOS Constitutional Contracts | Kernel Core | FROZEN | Immutable Core |
| Product Composition | Product Contracts | Product Registry | VERIFIED | Runtime Product Graph |
| Experience Composition | Experience Contracts | Experience Engine | VERIFIED | Runtime Experience State |
| Deployment | Deployment Contracts | Deployment Runtime | VERIFIED | Deployment Manifest |
| Identity | Identity Contract + Runtime | Identity Implementation | VERIFIED | Session Validation |
| Capability Commands | Capability Registry | capability-command-registry.ts | VERIFIED | Command Execution Logs |
| HTTP Interface | Governed API Contract | API Routes | PARTIALLY_VERIFIED | OpenAPI Projection |
| Transformation | Transformation Contracts | Pipeline T001-T005 | FROZEN | IR Transformation Chain |
| Evidence | Evidence & Provenance Graph | Evidence Store | VERIFIED | Provenance Records |
| Governance | Governance Contracts | Governance Engine | PARTIALLY_VERIFIED | Sprint Backlog State |

---

## Analisis Setiap Domain

### 1. Capability Commands
- **Contract Authority**: Existing Capability Registry / command definition
- **Runtime Implementation**: `capability-command-registry.ts`
- **Temuan**: Method `list()` sudah ada dan mengembalikan metadata lengkap (input/output/route), tetapi `getAllCapabilities()` belum diimplementasikan
- **Status**: HOLD — tidak ada perubahan implementasi sampai audit ECI-01 selesai sepenuhnya

### 2. HTTP Interface
- **Contract Authority**: Governed API Contract
- **Runtime Implementation**: API Routes
- **Temuan**: 
  - POST Execution endpoint `/api/capabilities/{cap}/{commandName}` sudah berfungsi penuh
  - GET Discovery endpoint `/api/capabilities/list` sudah ada tetapi menggunakan fallback hardcoded
- **Status**: PARTIALLY_VERIFIED — menunggu implementasi `getAllCapabilities()`

### 3. Transformation Pipeline
- **Contract Authority**: Transformation Contracts T001-T005
- **Runtime Implementation**: Stack IR
- **Status**: FROZEN — seluruh pipeline transformasi sudah terverifikasi dan tidak dapat diubah tanpa controlled evolution

### 4. Identity
- **Contract Authority**: Identity Contract + Runtime Identity Implementation
- **Runtime Implementation**: Session validation
- **Status**: VERIFIED — seluruh implementasi identity sudah sesuai dengan kontrak

---

## Model API Discovery yang Direkomendasikan

```
Existing Formal Contracts
  (Governance and domain definitions)
       |
       v
Existing Capability Registry
  (Runtime command metadata and lookup)
       |
       v
Governed Discovery Projection
  (Metadata · Schema · Visibility · Authority · Version)
       |
       v
GET Discovery (Read-only)
       |
       v
POST Execution (Existing authority)
       |
       v
EOS API Developer Experience
  (Scalar · EOS Docs · SDK · Developer Guides)
```

**Rekomendasi**: Registry-first, contract-aware where evidence exists. Artinya, registry tetap menjadi sumber metadata runtime, sedangkan formal contracts memberikan informasi governance dan semantics yang dapat dihubungkan secara eksplisit. Jangan menggabungkan keduanya secara otomatis berdasarkan nama command.

---

## Acceptance Criteria Konformasi

| Area | Acceptance Criteria |
|------|---------------------|
| Schema | Format dan dialect teridentifikasi |
| Invariants | Dapat ditelusuri ke validation mechanism |
| References | Internal references tervalidasi |
| Lifecycle | Status dan promotion rules terverifikasi |
| Runtime Mapping | Implementasi terkait dapat diidentifikasi |
| Test Mapping | Existing verification tests ditemukan |
| Evidence Mapping | Evidence tersedia atau gap dicatat |

---

## Prinsip Konformasi

1. **Formal schema tidak otomatis menjamin runtime conformance** — provider contract testing diperlukan untuk memeriksa apakah implementasi benar-benar memenuhi kontrak yang dipublikasikan.
2. **Contract Compatibility Intelligence** — kontrak tidak cukup hanya valid secara sintaksis, kita juga perlu mengetahui apakah perubahan kontrak memengaruhi consumers.
3. **Tidak perlu membuat pipeline kedua** jika existing test infrastructure dan evidence mechanisms dapat digunakan.

---

## Exit Criteria Fase C1

✅ Contract-to-runtime mapping terverifikasi  
✅ Contract conformance evidence teridentifikasi  
✅ Gap konformasi tercatat  
✅ Model API Discovery terdefinisi