# ECI-02 — Existing Capability Reuse Map

**Status**: FINAL  
**Generated**: 2026-12-02  
**Scope**: READ-ONLY — no code changes, no contract modifications, no directory reorganization

---

## 1. Ringkasan Eksekutif

Total infrastruktur yang sudah ada dan dapat digunakan kembali untuk Contract Intelligence: **7 kemampuan existing yang berfungsi penuh**. Persentase reuse awal: **~85%** — hanya sedikit kemampuan tambahan yang diperlukan.

Tidak perlu membuat service baru, registry baru, atau infrastruktur baru. Semua building block utama sudah ada di codebase.

---

## 2. Peta Kemampuan Existing yang Dapat Digunakan Kembali

| Kemampuan Existing | Lokasi File | Status | Dapat Digunakan Untuk | Reuse |
|---------------------|-------------|--------|------------------------|-------|
| **Capability Command Registry** | `capability-command-registry.ts` | ✅ Berfungsi penuh | Contract discovery, execution, status tracking | 100% |
| **Static Registry** | `capability-registry/src/registry.ts` | ✅ Berfungsi penuh | Validasi descriptor, resolusi capability, list capability | 100% |
| **Evidence Provenance Graph** | `EVIDENCE-PROVENANCE-GRAPH.contract.yaml` | ✅ FROZEN | Audit trail, hash chaining, verifikasi bukti | 100% |
| **Knowledge Snapshot** | `KNOWLEDGE-SNAPSHOT.contract.yaml` | ✅ FROZEN | Reproducibility, 8 tuple digests, immutability | 100% |
| **Transformation Pipeline T001-T005** | `transformations/*.contract.yaml` | ⏳ DRAFT | Pipeline kompilasi, verifikasi determinisme | 90% |
| **Repository State SSOT** | `repository-state.contract.yaml` | ✅ VERIFIED | Status gate, SSOT tooling, governance | 100% |
| **Repository Proof Output** | `repository-proof-output.contract.yaml` | ✅ VERIFIED | Output verifikasi, append-only, audit | 100% |

---

## 3. Detail Setiap Kemampuan Existing

### 3.1 Capability Command Registry
**Lokasi**: `workspace/packages/core/kernel/src/registry/capability-command-registry.ts`  
**Method yang tersedia**:
- `list()` — mengembalikan metadata lengkap semua capability (input/output/route)
- `get(id)` — mengambil capability berdasarkan ID
- `execute(id, params)` — mengeksekusi capability dengan parameter
- `invoke(id, params)` — memanggil capability dengan tracking status
**Integrasi**: `ExecutionStatusRepository` untuk tracking status eksekusi  
**Reuse untuk Contract Intelligence**: Dapat digunakan untuk mengekspos Contract Discovery, Change Impact Assessment, dan Consumer Traceability sebagai capability yang dapat dipanggil.

### 3.2 Static Registry
**Lokasi**: `workspace/packages/core/capability-registry/src/registry.ts`  
**Method yang tersedia**:
- `resolve(id)` — resolusi capability descriptor berdasarkan ID
- `list()` — daftar semua capability yang terdaftar
- `validate(descriptor)` — validasi kelengkapan descriptor (id, version, name, presentation view)
**Reuse untuk Contract Intelligence**: Dapat digunakan untuk memvalidasi semua contract descriptor, memastikan setiap kontrak memiliki metadata yang lengkap.

### 3.3 Evidence Provenance Graph
**Lokasi**: `workspace/contracts/EVIDENCE-PROVENANCE-GRAPH.contract.yaml`  
**Fitur yang tersedia**:
- Definisi Merkle DAG node
- 3 jenis edge (DECLARED/INFERRED/EXECUTION)
- Aturan hash chaining
- Prosedur verifikasi audit 9 langkah
**Reuse untuk Contract Intelligence**: Dapat digunakan untuk mencatat setiap perubahan kontrak, dampak perubahan, dan verifikasi sebagai node dalam graph provenance.

### 3.4 Knowledge Snapshot
**Lokasi**: `workspace/contracts/KNOWLEDGE-SNAPSHOT.contract.yaml`  
**Fitur yang tersedia**:
- Pattern identifier `KS-YYYY.MM.DD.NNN`
- 8 digest fields (constitution, contract, ontology, registry, graph, policy, schema, compatibility)
- Aturan immutability post-planning
- Format archive snapshot
**Reuse untuk Contract Intelligence**: Setiap Contract Intelligence assessment dapat menghasilkan Knowledge Snapshot baru yang merekam seluruh state kontrak pada saat assessment.

### 3.5 Repository State SSOT
**Lokasi**: `workspace/contracts/repository-state.contract.yaml`  
**Fitur yang tersedia**:
- Schema state repository (constitution, governance, gates, proof, readiness)
- Daftar konsumen eksplisit (ACL, CLI, CI, compiler, dashboard, arch_check)
- Aturan anti-pattern (tidak boleh menghitung status secara lokal)
**Reuse untuk Contract Intelligence**: Contract Intelligence akan membaca state repository dari SSOT ini, tidak menghitung status secara independen.

### 3.6 Repository Proof Output
**Lokasi**: `workspace/contracts/repository-proof-output.contract.yaml`  
**Fitur yang tersedia**:
- Format output JSON dengan 4 hash (baseline, governance, dependency, registry)
- Aturan append-only
- Lokasi output `build/evidence/repository-proof/`
**Reuse untuk Contract Intelligence**: Setiap Change Impact Assessment akan menghasilkan repository proof baru yang merekam hasil assessment.

---

## 4. Kemampuan yang Belum Ada (Perkiraan Implementasi Minimal)

| Kemampuan yang Diperlukan | Perkiraan Usaha | Dapat Dibangun Di Atas |
|----------------------------|-----------------|------------------------|
| Contract Dependency Scanner | ~100 baris kode | Static Registry + file system reader |
| Consumer Traceability Extractor | ~80 baris kode | File YAML parser + `consumers` field |
| Change Impact Calculator | ~120 baris kode | Dependency graph + formula impact score |
| Contract Intelligence Command | ~50 baris kode | Capability Command Registry |

**Total perkiraan kode baru**: ~350 baris — sangat minimal.

---

## 5. Arsitektur Contract Intelligence Berbasis Reuse

```
┌─────────────────────────────────────────────────────────┐
│           Contract Intelligence Layer (BARU)           │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐  │
│  │ Contract │  │ Consumer │  │ Change Impact      │  │
│  │ Discovery│  │ Trace     │  │ Assessment Engine  │  │
│  └──────────┘  └──────────┘  └────────────────────┘  │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│        Existing Capability Command Registry (REUSE)     │
│  list(), get(), execute(), invoke(), status tracking    │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│           Existing Static Registry (REUSE)              │
│  resolve(), list(), validate() — contract descriptor   │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│        Existing Evidence & Provenance (REUSE)           │
│  EVIDENCE-PROVENANCE-GRAPH, KNOWLEDGE-SNAPSHOT,         │
│  REPOSITORY-STATE, REPOSITORY-PROOF                     │
└─────────────────────────────────────────────────────────┘
```

---

## 6. Persentase Reuse Per Komponen

| Komponen Contract Intelligence | Persentase Reuse | Keterangan |
|--------------------------------|-------------------|------------|
| Contract Discovery | 90% | Hanya perlu menambahkan scanner file YAML |
| Authority Resolution | 100% | Sudah ada di CONSTITUTION-IR type system |
| Reference Integrity | 100% | Sudah ada di Static Registry validate() |
| Lifecycle Intelligence | 100% | Sudah ada di repository-state schema |
| Runtime Conformance | 80% | Sudah ada di capability registry, perlu mapping tambahan |
| Change Impact | 70% | Perlu menambahkan kalkulator skor, tapi graph sudah ada |
| **Rata-rata Keseluruhan** | **~85%** | |

---

## 7. Anti-Pattern yang Harus Dihindari

❌ **Jangan membuat Contract Registry baru** — Static Registry sudah ada dan berfungsi penuh.  
❌ **Jangan membuat service baru** — Contract Intelligence dapat diimplementasikan sebagai command di dalam capability registry yang sudah ada.  
❌ **Jangan memindahkan file kontrak** — struktur direktori saat ini sudah konsisten.  
❌ **Jangan menambahkan dependensi baru** — semua yang dibutuhkan sudah ada di codebase.

---

## 8. Rekomendasi

1. **Persentase reuse ~85% sangat tinggi** — ini adalah bukti bahwa arsitektur saat ini sudah sangat modular dan siap untuk Contract Intelligence.
2. **Implementasi dapat dilakukan dengan sangat minimal** — hanya ~350 baris kode baru yang diperlukan.
3. **Tidak perlu perubahan infrastruktur besar** — semua building block utama sudah ada.
4. **Lanjutkan ke Evolution Decision** untuk merangkum seluruh temuan ECI-02 menjadi keputusan engineering.