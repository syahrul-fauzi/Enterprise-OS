# EOS API Developer Experience — Strategic Architecture Document

## 1. Strategic Vision and Objectives

EOS API Developer Experience (DX) adalah sistem end-to-end yang memungkinkan developer, agent, dan sistem eksternal untuk menemukan, memahami, mengeksekusi, dan memverifikasi capability command melalui interface API yang konsisten, aman, dan terstandarisasi.

### Core Objectives
1. **Discovery**: Developer dapat menemukan semua capability yang tersedia tanpa membuka kode sumber
2. **Understanding**: Setiap command memiliki schema input/output, deskripsi, dan contoh yang jelas
3. **Execution**: Eksekusi command melalui interface HTTP yang standar dengan session-based authentication
4. **Verification**: Setiap eksekusi menghasilkan evidence yang dapat diaudit dan diverifikasi
5. **Evolution**: API dapat berkembang tanpa merusak kompatibilitas mundur

---

## 2. Architecture and Sovereignty Boundaries

### System Boundaries
| Layer | Sovereignty | Responsibility |
|-------|-------------|----------------|
| **Capability Registry** | Core Kernel | Sumber kebenaran tunggal untuk semua command metadata, schema, dan eksekusi |
| **API Platform** | Web App | HTTP interface untuk discovery, dokumentasi, dan eksekusi |
| **OpenAPI Projection** | Generated | Representasi kontrak API yang dihasilkan dari registry, bukan sumber kebenaran |
| **Scalar UI** | Documentation Layer | Interface interaktif untuk developer, tidak mengandung logika bisnis |

### Critical Principle
> **Registry is the only source of truth.** Semua dokumentasi, schema, dan spesifikasi API dihasilkan secara otomatis dari registry. Tidak ada duplikasi definisi command di luar registry.

---

## 3. Developer Adoption Journey

```
Phase 1: Discovery
  ↳ GET /api/capabilities — List semua command dengan metadata dasar
  ↳ GET /api/capabilities/{cap}/{name} — Detail satu command dengan schema lengkap

Phase 2: Understanding
  ↳ Buka dokumentasi interaktif Scalar
  ↳ Lihat contoh request/response
  ↳ Verifikasi required authority dan parameter

Phase 3: Execution
  ↳ POST /api/capabilities/{cap}/{name} — Eksekusi command dengan session context
  ↳ Terima response dengan executionId dan evidence

Phase 4: Verification
  ↳ Gunakan executionId untuk memverifikasi status
  ↳ Akses evidence chain untuk audit
```

---

## 4. Capability-First Discovery

### Discovery Endpoints
| Endpoint | Method | Responsibility |
|----------|--------|----------------|
| `/api/capabilities` | GET | List semua command dengan metadata ringkas (capability, name, route, version, kind) |
| `/api/capabilities/{cap}/{name}` | GET | Detail satu command dengan schema input/output lengkap, deskripsi, dan authority requirements |

### Metadata Contract
Setiap command dalam registry memiliki field berikut:
```typescript
{
  capability: string,        // Namespace capability (misal: "legal-document")
  name: string,              // Nama command (misal: "document.create")
  version: string,           // Versi command (misal: "1.0.0")
  kind: string,             // Jenis command (action, query, validation)
  input: JSONSchema,        // Schema input yang divalidasi
  output: JSONSchema,       // Schema output yang dijamin
  route: string,            // Path API yang sudah diformat
  description?: string,     // Deskripsi command
  authority?: string[],     // Required authority untuk eksekusi
  examples?: Example[]      // Contoh request/response
}
```

---

## 5. GET Discovery / POST Execution Model

### Separation of Concerns
Endpoint `/api/capabilities/{cap}/{name}` mendukung dua method dengan tanggung jawab yang jelas terpisah:

| Method | Responsibility | Constraints |
|--------|----------------|-------------|
| **GET** | Mengembalikan metadata command dan schema | Read-only, tidak memanggil `execute()`, tidak memerlukan session (kecuali untuk restricted command) |
| **POST** | Mengeksekusi command dengan input tertentu | Memerlukan session, tenant/workspace context, authorization, menghasilkan evidence |

### Implementation Requirements for GET
1. **Tidak memanggil `execute()` sama sekali** — hanya membaca metadata dari registry
2. **Metadata berasal dari `capabilityRegistry.get()`** — tidak ada registry kedua
3. **Schema visibility mengikuti classification** — command restricted hanya terlihat untuk tenant yang berwenang
4. **Tidak mengungkap detail implementasi internal** — hanya kontrak publik yang diekspos
5. **Caching dikendalikan eksplisit** — metadata command statis dapat di-cache, tenant-specific metadata tidak

---

## 6. OpenAPI and Contract Projection

### Generation Model
OpenAPI spec **dihasilkan secara otomatis** dari `capabilityRegistry.list()`, bukan didefinisikan secara manual:

```
Capability Registry → toOpenAPI() → OpenAPI Spec → Scalar UI
```

### Contract Projection Rules
1. Setiap command menjadi satu `POST` path di OpenAPI
2. Schema `input` command menjadi `requestBody`
3. Schema `output` command menjadi `200 Response`
4. `description` command menjadi summary dan description endpoint
5. `examples` command menjadi request/response examples di dokumentasi

### Critical Constraint
> **Manual OpenAPI definitions are forbidden.** Semua perubahan kontrak API harus dilakukan melalui `register()` command di registry.

---

## 7. Scalar Integration Strategy

Scalar adalah library UI yang menyediakan dokumentasi API interaktif. Integrasi Scalar mengikuti prinsip berikut:

1. **Scalar hanya sebagai presentation layer** — tidak mengandung logika bisnis atau definisi command
2. **Scalar membaca dari OpenAPI spec yang dihasilkan registry** — selalu sinkron dengan implementasi
3. **Route terpisah untuk dokumentasi** — `/docs/api` menampilkan Scalar UI
4. **Dokumentasi hanya untuk developer** — tidak terlihat oleh end user aplikasi

---

## 8. Security and Governance

### Discovery Security
- **Public command**: Dapat diakses tanpa session authentication
- **Restricted command**: Hanya terlihat untuk tenant/workspace yang memiliki authority
- **Internal command**: Tidak muncul di discovery sama sekali

### Execution Security
- Semua `POST` eksekusi memerlukan `eos-workspace-session` cookie atau explicit session parameter
- Setiap eksekusi memverifikasi tenant isolation dan workspace context
- Setiap eksekusi mencatat evidence chain yang tidak dapat diubah
- Authorization boundary diperiksa sebelum command dijalankan

### Governance Rules
1. Semua command baru harus terdaftar di registry sebelum dapat dieksekusi
2. Perubahan schema input/output memerlukan perubahan versi command
3. Deprecasi command diumumkan melalui metadata registry
4. Tidak ada endpoint API hardcode yang tidak melalui capability registry

---

## 9. Evolution Roadmap and Decision Gates

| Phase | Description | Status | Decision Gate |
|-------|-------------|--------|---------------|
| P0 — Foundation | Capability Registry + POST Execution | ✅ COMPLETED | Approved |
| P0.5 — Strategic Assessment | Read-only metadata contract & security assessment | ✅ COMPLETED | Recon selesai |
| P1 — Command Discovery | GET handler untuk endpoint detail capability | ⏳ HOLD | Menunggu otorisasi eksplisit |
| P2 — Contract Standardization | `toOpenAPI()` method di registry + Scalar integration | ⏳ HOLD | H2 tidak diotorisasi |
| P3 — Advanced DX | SDK generation, MCP tools, versioning | ⏳ HOLD | Belum dibahas |

---

## 10. Capability Metadata Contract — Recon Findings

### Struktur Metadata Yang Sudah Terverifikasi di Registry
Berdasarkan read-only reconnaissance [capability-command-registry.ts](file:///home/ios-id/eos/workspace/packages/core/kernel/src/registry/capability-command-registry.ts):

| Field | Status | Contoh |
|-------|--------|--------|
| `kind` | ✅ ADA | `"command"` |
| `capability` | ✅ ADA | `"work-core"` |
| `name` | ✅ ADA | `"work.create"` |
| `version` | ✅ ADA | `"1.0.0"` |
| `schema.input` | ✅ ADA | JSON Schema yang sama dengan runtime validation |
| `schema.output` | ✅ ADA | JSON Schema yang sama dengan runtime validation |
| `execute` | ✅ ADA | Function handler eksekusi |

### Semantic Contract Gap (Non-blocking)
Field tambahan berikut **tidak blocking untuk P1**, dapat ditambahkan secara incremental:
- `description` — Deskripsi command untuk developer
- `authority` — Required permission untuk eksekusi
- `classification` — Public/restricted/internal
- `deprecated` — Status command yang usang
- `examples` — Contoh request/response

---

## 11. Discovery Security Model — Design Decision

### Kebijakan Akses Metadata
| Akses | Kebijakan |
|-------|-----------|
| GET Discovery | Memerlukan session authentication (sama dengan POST) |
| POST Execution | Sudah ada session + tenant isolation + authorization |
| Public command description | Hanya dapat dipublikasikan jika disetujui secara eksplisit |
| Input/output schema | Default authenticated-only sampai ada klasifikasi |
| Internal implementation details | Tidak pernah diekspos melalui discovery |

### Security Principle
> **Discovery security tidak pernah lebih longgar dari execution security.** GET handler harus menggunakan layer authentication yang sama dengan POST untuk menghindari exposure metadata yang tidak diinginkan.

---

## 12. Current Decision Status

| Item | Status |
|------|--------|
| Strategic architecture document | ✅ COMPLETE |
| Read-only feasibility audit | ✅ COMPLETE — `capabilityRegistry.get()` sudah ada, estimasi ~15 baris kode |
| Metadata contract & security assessment | ✅ COMPLETE — Tidak ada blocking gap untuk P1 |
| P1 GET handler implementation | ⏳ HOLD — Menunggu otorisasi eksplisit |
| H2 OpenAPI standardization | ❌ UNAUTHORIZED |
| Scalar integration | 📅 DEFERRED |

### Next Strategic Principle
> Jangan memperbesar implementasi ketika satu perubahan kecil yang tepat dapat membuka leverage jauh lebih besar. EOS API DX harus bergerak menuju developer adoption infrastructure, bukan sekadar bertambahnya endpoint dan dokumentasi.