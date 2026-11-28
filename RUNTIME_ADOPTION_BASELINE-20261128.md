# RUNTIME ADOPTION BASELINE — EVIDENCE REGISTRY
## Tanggal Baseline: 2026-11-28

## KATEGORI BASELINE

### 1. HISTORICAL EVIDENCE BASELINE
- **Periode observasi:** Semua evidence historis yang terekam
- **Produk dengan runtime evidence terverifikasi:** 4/17 = 23,5%
  - LawyersHub: 11 invocation Evidence Registry dengan 100% success rate
  - Digital Operations: 6 invocation operasional dengan 100% success rate
  - Workflow Engine: Code integrated dengan runtime evidence melalui LawyersHub
  - SMACE: Code integrated dengan runtime evidence (3 invocation pada 2026-11-20)
- **Total invocation Evidence Registry tercatat:** 16
  - 10 invocation `search-evidence-registry` dari LawyersHub
  - 6 invocation `record-evidence` dari SMACE
  - 2 invocation `search-evidence-registry` dari system-wide log
- **Tanggal evidence terbaru:** 2026-11-20 (SMACE)
- **Tanggal evidence tertua:** 2026-08-04 (LawyersHub)

### 2. CURRENT RUNTIME ADOPTION BASELINE (28-DAY OBSERVATION)
- **Periode observasi:** 2026-10-31 s/d 2026-11-28
- **Produk dengan invocation Evidence Registry dalam 28 hari terakhir:** 2/17 = 11,8%
  - Digital Operations: 6 invocation pada tanggal 2026-11-15
  - SMACE: 3 invocation pada tanggal 2026-11-20
- **Produk tanpa invocation dalam 28 hari terakhir:** 15/17 = 88,2%
  - LawyersHub: Evidence terakhir pada 2026-08-08 (lebih dari 28 hari yang lalu)
  - Semua produk lain: Tidak ada invocation Evidence Registry yang terekam

### 3. SOURCE INTEGRATION COVERAGE
- **Produk dengan code integrated with runtime evidence:** 2 produk
  - Workflow Engine: Memiliki panggilan aktual ke Evidence Registry dalam kode implementasi, dengan runtime evidence dari LawyersHub
  - SMACE: Memiliki panggilan aktual ke Evidence Registry di 7 lokasi implementasi berbeda, dengan runtime evidence terverifikasi pada 2026-11-20
- **Produk dengan required only:** 2 produk
  - Ecommerce Ops: Hanya mendaftarkan Evidence Registry sebagai required capability
  - ILC: Hanya mendaftarkan Evidence Registry sebagai required capability
- **Produk dengan import only:** 3 produk/capability
  - Business Intelligence: Hanya memiliki import tanpa panggilan aktual
  - Knowledge Graph: Hanya memiliki import tanpa panggilan aktual
  - Observability: Hanya memiliki import tanpa panggilan aktual
- **Produk planning only:** 12 produk
  - Tidak memiliki referensi apapun ke Evidence Registry dalam kode implementasi

## KESIMPULAN BASELINE
- **Verified runtime adoption (historical):** 23,5% — terverifikasi melalui evidence invocation (LawyersHub, Digital Operations, Workflow Engine, SMACE)
- **Current 28-day adoption:** 11,8% — Digital Operations dan SMACE memiliki invocation dalam 28 hari terakhir
- **Source integration coverage:** 7 produk memiliki integrasi kode yang kuat (2 code integrated with runtime evidence, 2 required only, 3 import only)
- **Target portfolio adoption:** Tidak semua 17 produk wajib menggunakan Evidence Registry — integrasi harus didasarkan pada kebutuhan evidence dan business value

## NEXT ACTION
- Mulai rolling 28-day observation periode berikutnya
- Verifikasi runtime invocation untuk produk dengan required only status (ILC, Ecommerce Ops)
- Lanjutkan audit untuk produk dengan import only status
- Periksa apakah ada invocation tambahan dalam 28 hari terakhir