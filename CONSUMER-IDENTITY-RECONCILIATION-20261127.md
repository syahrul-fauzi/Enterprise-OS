# CONSUMER IDENTITY RECONCILIATION REPORT — 2026-11-27

## EXECUTIVE SUMMARY
Status: COMPLETED
Rekonsiliasi identitas consumer Evidence Registry selesai. Hasilnya:
- Ada 17 produk kanonis yang terverifikasi dari direktori `workspace/products/`
- Daftar consumer Evidence Registry sebelumnya mencantumkan 7 nama, yang terdiri dari:
  - 2 produk kanonis (LawyersHub, ILC)
  - 5 capability (Workflow Engine, Knowledge Graph, Observability, Requirements Traceability, Governance Evidence)
  - 1 capability terpisah (Legal Community)
- Tidak ada alias atau duplikasi hitungan antara produk kanonis dan capability
- Verified floor runtime adoption tetap 1/17 = 5.9% (hanya LawyersHub yang memiliki bukti runtime)

## CANONICAL PRODUCT LIST (17)
1. acaas
2. academic
3. admin-support
4. agentic-work
5. business-intelligence
6. commsme
7. dataops
8. deal-coordinator
9. digital-operations
10. ecommerce-ops
11. human-ai-collab
12. ilc
13. issues-ids
14. lawyershub
15. services-id
16. smace
17. value-metering

## CONSUMER DECLARATIVE LIST (7)
| Nama | Tipe Entitas | Status Integrasi |
|------|--------------|------------------|
| LawyersHub | Produk kanonis | Runtime evidenced |
| Workflow Engine | Capability | Code integrated |
| Knowledge Graph | Capability | Import only |
| Observability | Capability | Import only |
| ILC | Produk kanonis | Dependency only |
| Requirements Traceability | Capability | Not integrated |
| Governance Evidence | Capability | Planning only |

## CAPABILITY TIDAK TERMASUK DALAM DAFTAR CONSUMER
| Nama | Tipe Entitas | Status Integrasi |
|------|--------------|------------------|
| Legal Community | Capability | Not integrated |

## CONCLUSION
- Hanya 2 produk kanonis yang memiliki deklarasi dependency ke Evidence Registry: LawyersHub dan ILC
- 5 capability memiliki deklarasi dependency ke Evidence Registry: Workflow Engine, Knowledge Graph, Observability, Requirements Traceability, Governance Evidence
- 1 capability tidak memiliki deklarasi dependency ke Evidence Registry: Legal Community
- Verified floor runtime adoption tetap **1/17 = 5.9%** (hanya LawyersHub yang memiliki bukti runtime)
- Source integration coverage: 2 kandidat teridentifikasi (LawyersHub dan Workflow Engine)
- Final actual portfolio adoption: UNKNOWN — audit incomplete