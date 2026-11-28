# AV-05 — Runtime Adoption Baseline Report
**Tanggal:** 2026-11-27  
**Status:** IN PROGRESS  
**Auditor:** EOS Master Agent

## RINGKASAN EKSEKUTIF
Laporan baseline adopsi runtime Evidence Registry telah diperbarui untuk mencerminkan hasil audit terbaru dari seluruh calon consumer. Hasil pemeriksaan menunjukkan bahwa dari delapan calon consumer Evidence Registry yang teridentifikasi: 1 produk memiliki bukti invocation runtime, 3 entitas memiliki integrasi source code yang kuat tetapi tidak ada bukti invocation runtime, 2 entitas hanya memiliki import, 1 produk hanya memiliki deklarasi required, dan 1 capability bertindak sebagai agregator bukti. Provisional verified floor adopsi runtime tetap sebesar 5,9% (1/17 produk kanonis).

## KLASIFIKASI CALON CONSUMER
| Entitas | Tipe | Source Integration | Runtime Evidence | Kesimpulan |
|---------|-------|--------------------|------------------|------------|
| LawyersHub | Product | Full integration | Ada | Runtime evidenced |
| SMACE | Product | Full integration | Belum ada | Code integrated |
| Workflow Engine | Capability | Full integration | Belum ada | Code integrated |
| Requirements Traceability Matrix | Capability | Full integration | Belum ada | Code integrated |
| Knowledge Graph | Capability | Import only | Belum ada | Unverified |
| Observability | Capability | Import only | Belum ada | Unverified |
| ILC | Product | Required only | Belum ada | Required only |
| Governance Evidence | Capability | Planning only | Belum ada | Planning only |

## TEMUAN TEKNIS
### 1. Runtime Evidenced
- **LawyersHub:** Memiliki bukti invocation runtime `evidence-registry` di file `runtime-invocations.jsonl` dengan operasi yang tercatat, timestamp, dan status keberhasilan.

### 2. Source Integrated
- **SMACE:** Memiliki panggilan aktual ke `evidenceRegistryService` di dalam kode, tetapi tidak ada invokasi `evidence-registry` di file `runtime-invocations.jsonl`.
- **Workflow Engine:** Memiliki panggilan aktual ke `evidenceRegistryService` di dalam kode, tetapi tidak memiliki direktori `evidence/verification` sama sekali.
- **Requirements Traceability Matrix:** Memiliki panggilan aktual ke `evidenceRegistryService` di dalam kode, tetapi tidak ada invokasi `evidence-registry` di file `runtime-invocations.jsonl`.

### 3. Import Only
- **Knowledge Graph:** Hanya memiliki import `evidence-registry` di file `knowledge-graph.service.ts` dan `capability.yaml`, tetapi tidak ada panggilan aktual ke `evidenceRegistryService` di dalam kode.
- **Observability:** Hanya memiliki import `evidence-registry` di file `observability.service.ts` dan `capability.yaml`, tetapi tidak ada panggilan aktual ke `evidenceRegistryService` di dalam kode.

### 4. Required Only
- **ILC:** Hanya memiliki deklarasi `requiredCapabilities` di file `product.binding.yaml` dan `recon-results.json`, tetapi tidak ada import atau panggilan ke `evidenceRegistryService` di dalam kode runtime.

### 5. Planning Only
- **Governance Evidence:** Bertindak sebagai agregator bukti, tidak memiliki panggilan langsung ke `evidenceRegistryService` di dalam kode.

## PERHITUNGAN BASELINE
- **Verified runtime adoption:** 1/17 — 5,9% provisional
- **Source integration coverage:** 3 kandidat teridentifikasi
- **Final actual portfolio adoption:** UNKNOWN — audit incomplete

## REKOMENDASI
- Pertahankan HOLD — GATE 2 sesuai arahan War Room, jangan mengunci actual adoption baseline
- Lakukan consumer identity reconciliation untuk memastikan mapping konsisten dengan 17 produk kanonis
- Gunakan telemetry existing untuk pembuktian runtime, tidak perlu membuat capability baru atau perubahan Core/.eos-state

## STATUS PELAPORAN
- Provisional verified floor: 5,9% (1/17)
- Audit progress: 8/8 calon consumer selesai
- Next action: Consumer Identity Reconciliation