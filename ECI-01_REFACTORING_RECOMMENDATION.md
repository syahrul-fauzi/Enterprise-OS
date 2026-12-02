# ECI-01 — Refactoring Recommendation

**Status:** Fase 3 · Dalam penyusunan  
**Audit:** ECI-01 Read-only Audit  
**Tanggal:** 2026-12-02  
**Keputusan:** HOLD semua perubahan implementasi sampai audit selesai sepenuhnya

---

## Ringkasan Temuan Fase 1 dan 2

### Fase 1 — Contract Inventory (Selesai ✅)
- **19 kontrak terverifikasi** di workspace/contracts
- Empat kelompok utama: Composition, Semantic & Information, Transformation, Governance
- Lifecycle konsisten: DRAFT → REVIEWED → VERIFIED → FROZEN
- Semua ID kontrak terjaga dan tidak berubah

### Fase 2 — Contract Reference Graph + Runtime Conformance Mapping (Selesai ✅)
- Contract Reference Graph menghubungkan 19 kontrak dengan dependensi satu sama lain
- Runtime Conformance Mapping memetakan kontrak dengan implementasi capability dan API
- Pipeline transformasi T001-T005 dan stack IR FROZEN sudah terverifikasi
- Capability Registry + 20+ domain capability runtime sudah terpetakan

---

## Prioritas Rekomendasi

### P0 — Tindakan yang Disetujui (Read-only)
| Area | Tindakan | Alasan |
|------|----------|--------|
| Contract Classification | Menyelesaikan klasifikasi kategori dan authority untuk semua kontrak | Memastikan tidak ada overlap tanggung jawab |
| Contract Metadata Consistency | Menyamakan metadata minimum (ID, version, status, owner) | Meningkatkan keterlacakan |
| Contract Reference Integrity | Memvalidasi relasi antar-kontrak | Memastikan graph tetap konsisten |
| Contract Traceability Graph | Memperluas graph untuk mencakup capability, runtime, API, test, evidence | Menjawab pertanyaan dampak perubahan |

### P1 — Tindakan Masa Depan (Setelah Audit Selesai)
| Area | Tindakan | Prasyarat |
|------|----------|-----------|
| Runtime Conformance Mapping | Menghubungkan kontrak dengan implementasi runtime secara eksplisit | Traceability graph selesai |
| Lifecycle & Evidence Integration | Menghubungkan status kontrak dengan bukti conformance | Conformance evidence tersedia |
| Contract Compatibility Intelligence | Menganalisis dampak perubahan kontrak terhadap consumers | Traceability graph selesai |

### Tindakan yang Ditolak (Untuk Saat Ini)
| Tindakan | Alasan Penolakan | Status |
|----------|-------------------|--------|
| Membuat Contract Registry baru | Capability Registry sudah menjadi authority runtime yang valid | ❌ REJECT |
| Membuat Universal Contract Engine baru | Infrastruktur yang ada sudah cukup untuk kebutuhan saat ini | ❌ REJECT |
| Mengganti Capability Registry | Registry sudah berfungsi dengan baik dan tidak perlu diganti | ❌ REJECT |
| Memindahkan seluruh YAML tanpa dependency audit | Reorganisasi fisik hanya boleh dilakukan setelah audit dependency selesai | ❌ REJECT |
| Implementasi `getAllCapabilities()` di registry | Membutuhkan verifikasi authority dan konsistensi format output dengan formal contracts | ⏳ HOLD |
| Aktivasi H2 yang tidak terotorisasi | Prinsip "Reorganize the knowledge before reorganizing the files" | ❌ REJECT |

---

## Dependency Analysis — Mengapa `getAllCapabilities()` Tetap HOLD

### Temuan Recon
- Endpoint GET Discovery `/api/capabilities/list` sudah ada
- Method `list()` di registry sudah mengembalikan metadata lengkap (input/output/route)
- `getAllCapabilities()` belum diimplementasikan — fallback hardcoded masih digunakan
- Implementasi minimal hanya ~5 baris kode

### Alasan HOLD
1. **Verifikasi Authority**: Perlu memastikan bahwa Capability Registry adalah authority yang tepat untuk metadata yang diekspos melalui GET Discovery
2. **Konsistensi Format Output**: Output GET Discovery harus konsisten dengan formal contracts yang mengatur interface HTTP
3. **Registry-first, contract-aware**: Model yang direkomendasikan adalah registry sebagai sumber metadata runtime, dengan formal contracts memberikan informasi governance dan semantics secara eksplisit — bukan menggabungkan keduanya secara otomatis
4. **Prinsip evolusi**: "Reorganize the knowledge before reorganizing the files. Verify the authority before changing the architecture."

### Rekomendasi Akhir
Implementasi `getAllCapabilities()` akan dipertimbangkan kembali setelah:
- Audit ECI-01 selesai sepenuhnya
- Authority matrix untuk domain HTTP interface sudah terverifikasi
- Format output GET Discovery sudah disesuaikan dengan formal contracts

---

## Rekomendasi Langkah Selanjutnya Setelah Fase 3 Selesai

1. **Menyelesaikan ECI-01 Fase 3 penuh** — menghasilkan deliverable lengkap:
   - ECI-01_CONTRACT_INVENTORY.md
   - ECI-01_AUTHORITY_MATRIX.md
   - ECI-01_CONTRACT_REFERENCE_GRAPH.md
   - ECI-01_RUNTIME_CONFORMANCE_MATRIX.md
   - ECI-01_REFACTORING_RECOMMENDATION.md

2. **Menjalankan review governance** — memastikan semua rekomendasi konsisten dengan prinsip arsitektur EOS

3. **Memutuskan gate C2 — Contract Engineering Refactoring** — hanya setelah semua temuan Fase 1 dan 2 terverifikasi

4. **Mengevaluasi implementasi `getAllCapabilities()` kembali** — dengan mempertimbangkan hasil audit authority dan konsistensi format output

---

## Prinsip Evolusi
> **Reorganize the knowledge before reorganizing the files. Verify the authority before changing the architecture.**

---

*Dokumen ini akan diperbarui seiring dengan kemajuan audit ECI-01*