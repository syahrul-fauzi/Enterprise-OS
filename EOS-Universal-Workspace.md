# **EOS Architecture Deep Dive —&#x20;**`workspace/*`**&#x20;& Evolution of Workspaces**

## **Executive direction**

**EOS should evolve toward a Universal Workspace Model, but must not turn Workspace into a new core primitive.**

The architectural opportunity is not to make every kind of workspace one giant object. It is to establish a consistent way to resolve, provision, isolate, reuse, observe, and retire working environments while preserving one authority:

> **Work is continuous. Workspace is contextual. Execution is replaceable.**

My recommendation is to evolve the existing EOS architecture through a **Universal Workspace Fabric**: a coordination model over existing identity, Work, capability, runtime, storage, and execution infrastructure—not a new orchestrator or semantic authority.

There is an important distinction:

- `workspace/*` in the EOS repository is an **engineering and implementation surface**.
- Universal Workspace is an **architectural model** spanning several existing domains.
- Execution Workspace is a **physical or logical environment in which a Work is carried out**.

These must be related without being conflated.

## **1. Architecture diagnosis: satu kata, empat konteks**

Masalah mendasar dalam evolusi Workspace adalah satu istilah dipakai untuk merepresentasikan objek yang berbeda.

Saya merekomendasikan empat konteks berikut.

01 — Engineering Workspace

**Repository & engineering environment**

Tempat source code, package, aplikasi, kontrak, konfigurasi, dan engineering tooling berada.

Contoh EOS: `workspace/*`.

02 — Collaboration Workspace

**Tenant-scoped organizational resource**

Ruang kolaborasi milik organisasi atau tenant, dengan membership, role, dan akses.

Contoh EOS: `WorkspaceAggregate` pada Identity.

03 — Project / Work Context

**Business and continuity context**

Konteks tujuan, scope, dependency, actor, evidence, dan identitas pekerjaan.

Authority: Work Core untuk identitas dan kontinuitas Work.

04 — Execution Workspace

**Physical or logical execution environment**

Git worktree, container, remote sandbox, cloud computer, atau environment lain tempat pekerjaan dijalankan.

Keempat konteks tersebut dapat berhubungan, tetapi tidak boleh diperlakukan sebagai empat nama untuk satu database entity.

### **Hubungan yang benar**

**Work Core**

Identity · Continuity · Authority · Provenance

Semantic authority

**Work / Project Context**

Intent · Scope · Dependencies · Evidence

**Workspace Resolution**

Menentukan environment yang sesuai dengan kebutuhan Work

**Engineering**

`workspace/*`

**Collaboration**

Tenant Workspace

**Execution**

Worktree / Sandbox

**Project Context**

Business context

**Existing Execution Infrastructure**

Provider · Runtime · Storage · Repository · Observability

Diagram ini merupakan model konseptual, bukan usulan penambahan empat capability atau empat primitive.

**Aturan utamanya:** Workspace menyediakan tempat untuk mengerjakan Work. Workspace tidak memiliki kewenangan untuk mendefinisikan ulang identitas Work.

## **2. Deep dive terhadap&#x20;**`workspace/*`**&#x20;EOS**

Berdasarkan snapshot repository yang pernah kita telaah, struktur implementasi EOS memiliki delapan keluarga utama:

```
workspace/
├── apps/
├── capabilities/
├── packages/
├── products/
├── contracts/
├── decisions/
├── config/
└── scripts/
```

Catatan: ini adalah baseline struktur dari pemeriksaan historis, bukan klaim bahwa seluruh direktori tersebut masih identik pada HEAD repository terkini.

| Direktori       | Peran arsitektural                                         | Batas yang harus dijaga                                 |
| --------------- | ---------------------------------------------------------- | ------------------------------------------------------- |
| `apps/`         | Human/agent interface dan application entry points         | Tidak menjadi semantic authority                        |
| `capabilities/` | Reusable business dan execution capabilities               | Tidak membuat orchestrator duplikat                     |
| `packages/`     | Shared technical/domain foundations                        | Tidak menduplikasi contract authority                   |
| `products/`     | Product composition dan product-specific configuration     | Tidak menyalin implementasi capability                  |
| `contracts/`    | External integration, API, event, dan governance contracts | Tidak menduplikasi domain types                         |
| `decisions/`    | Architecture dan implementation decisions                  | Tidak menjadi runtime state                             |
| `config/`       | Environment dan system configuration                       | Tidak menjadi tempat menyimpan secret secara tidak aman |
| `scripts/`      | Engineering automation dan operational utilities           | Tidak menjadi hidden orchestration layer                |

### **Tiga boundary yang sangat penting**

**A.&#x20;**`packages/contracts-core`**&#x20;vs&#x20;**`contracts/`

- `packages/contracts-core`: shared semantic/domain contracts.
- `contracts/`: kontrak eksternal, integrasi, event, dan governance.

Jangan membuat dua definisi `WorkspaceAggregate` atau `WorkIdentity` dengan sumber kebenaran berbeda.

**B.&#x20;**`capabilities/`**&#x20;vs&#x20;**`products/`

- Capability merupakan reusable implementation.
- Product merupakan composition dan delivery surface.

Contohnya, sebuah product boleh menggunakan capability Identity dan Execution. Product tidak perlu membuat ulang mekanisme Identity atau Execution.

**C.&#x20;**`workspace/`**&#x20;vs business Workspace**

Direktori `workspace/` adalah engineering surface. Ia bukan otomatis representasi tenant Workspace, Project Workspace, atau Execution Workspace.

Pemisahan ini harus dipertahankan agar evolusi produk tidak menyebabkan kekacauan pada repository topology.

## **3. Apa yang dapat dipelajari dari Paperclip?**

Paperclip memiliki konsep Execution Workspace yang cukup relevan sebagai referensi desain.

Dokumentasinya menjelaskan bahwa sebuah execution workspace merupakan working directory dengan repository pada state tertentu, terkait dengan task run. Paperclip menyediakan pilihan isolated workspace, reused workspace, dan project primary workspace.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.paperclip.ing\&sz=32)

Paperclip Docs+1



[AIエージェントを「社員」として経営するOSS『Paperclip』徹底解剖——6.7万スターの中身、内部構造、そして率直な評価｜アイドリ | AI-Driven Lab](https://images.openai.com/static-rsc-4/dZi5X3HLO0KB2V-QuM5KYtWhHK7cJZpOjYMbavAVRYGiWES6NHcskLfY-gXzCd1vHyUm5wbMi30prjQS8KIIz35CdGgMLqGGF2xXAYNK45-i8bcgh--d0MvLtIEiO9WQ6s3u0xpr_zdzfFubTQtEeSD_3jdWV5-xytSyNj0vxgM?purpose=inline)

### **Perbandingan konsep**

| Dimensi            | Paperclip                             | Arah EOS                                                    |
| ------------------ | ------------------------------------- | ----------------------------------------------------------- |
| Isolated execution | Worktree per task                     | Isolasi berdasarkan kebutuhan dan risiko Work               |
| Reuse              | Workspace dapat dipakai beberapa task | Reuse dengan ownership, concurrency, dan authority boundary |
| Project default    | Primary project workspace             | Existing engineering/project environment                    |
| Runtime            | Service per workspace                 | Existing runtime infrastructure                             |
| Lifecycle          | Provision, finalize, archive, cleanup | Lifecycle dengan evidence preservation dan continuity       |
| Observability      | Tasks, services, logs, configuration  | Runtime observability plus Work provenance                  |
| Recovery           | Retry cleanup dan restore points      | Recovery tanpa mengganti logical Work identity              |

Paperclip juga memiliki mekanisme agar dependent task menunggu workspace upstream selesai difinalisasi. Ini merupakan pelajaran penting: task yang bergantung pada hasil task lain tidak boleh membaca workspace yang masih dalam keadaan berubah.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.paperclip.ing\&sz=32)

Paperclip Docs



### **Pelajaran yang sebaiknya diadopsi**

1. Workspace harus mempunyai hubungan eksplisit dengan Work yang menggunakannya.
2. Isolasi harus menjadi pilihan berdasarkan karakteristik pekerjaan.
3. Workspace reuse harus mempunyai aturan konsistensi.
4. Runtime service harus mempunyai batas isolasi yang jelas.
5. Finalization harus terjadi sebelum dependent work membaca hasil.
6. Cleanup harus gagal secara aman dan dapat diperiksa.

### **Pelajaran yang tidak boleh diadopsi secara mentah**

Paperclip berorientasi pada pengelolaan execution workspace untuk agent dan task. EOS mempunyai kebutuhan yang lebih luas: kontinuitas pekerjaan lintas manusia, agent, runtime, model, interface, dan environment.

Karena itu, jangan mengadopsi task sebagai semantic authority hanya karena Paperclip mengaitkan workspace dengan task run.

**EOS harus mengikat execution environment pada Work continuity, bukan menjadikan environment sebagai pemilik pekerjaan.**

## **4. Evolution: dari direktori Workspace menjadi Universal Workspace**

Saya melihat lima tahap evolusi yang masuk akal.

1. **Stage 0 — Repository Workspace**

   Existing foundation

   Fokus: struktur repository, package boundaries, aplikasi, capabilities, products, contracts, dan engineering tooling.

   Hasil: engineering surface yang konsisten.
2. **Stage 1 — Semantic Workspace Boundaries**

   Architecture clarification

   Memisahkan Engineering, Collaboration, Project/Work Context, dan Execution Workspace.

   Hasil: tidak ada ambiguitas ownership dan authority.
3. **Stage 2 — Execution Workspace Resolution**

   Design candidate

   Menentukan execution environment berdasarkan Work context, permission, isolation requirements, resource availability, dan provider.

   Hasil: Work dapat menggunakan environment yang sesuai tanpa mengetahui detail implementasi provider.
4. **Stage 3 — Execution Continuity & Assurance**

   Design candidate

   Memastikan checkpoint, evidence, recovery, runtime inspection, dan finalization.

   Hasil: Work dapat berpindah environment tanpa kehilangan continuity.
5. **Stage 4 — Universal Workspace Federation**

   Long-term direction

   Menghubungkan local repository, Git worktree, container, cloud sandbox, remote execution, dan berbagai provider.

   Hasil: satu pengalaman penggunaan, banyak jenis execution environment.

Perhatikan bahwa tahapan ini adalah roadmap evolusi arsitektur, bukan persetujuan implementasi.

## **5. Universal Workspace Fabric — proposed architecture**

Saya merekomendasikan model berikut sebagai desain target.

## **EOS Universal Workspace**

Conceptual architecture — existing capabilities reused

**Experience Layer**

Human · Agent · CLI · Browser · API

**Workspace Resolution & Policy**

Context resolution · Access policy · Provider selection · Isolation policy

Logical coordination over existing infrastructure, not a new orchestrator

**Provisioning**

Acquire · Prepare · Attach

**Isolation**

Tenant · Runtime · Filesystem

**Continuity**

Checkpoint · Resume · Recovery

**Assurance**

Verify · Evidence · Finalize

**Existing Execution Providers**

Git worktree · Local filesystem · Container · Remote sandbox · Cloud runtime

**EOS Work Core — authority across the entire architecture**

Logical Work identity · State · Authority · Provenance · Evidence · Continuity

Penting: diagram tersebut menunjukkan tanggung jawab arsitektural. Ia tidak mengharuskan kita membuat package atau capability baru untuk setiap kotak.

### **Bagaimana resolver bekerja?**

Secara konseptual:

```
interface WorkspaceResolutionContext {
  workId: WorkId;
  tenantId: TenantId;
  actorId: ActorId;

  requiredCapabilities: string[];
  isolationRequirement: string;
  continuityRequirement: string;
}

interface WorkspaceResolutionResult {
  providerId: string;
  executionReference: string;

  isolationLevel: string;
  resolvedFrom: string;

  expiresAt?: string;
}
```

Ini adalah ilustrasi kontrak integrasi, bukan rekomendasi langsung untuk menambahkan tipe baru ke `contracts-core`.

Resolver harus menggunakan authority dan capability yang sudah tersedia.

Misalnya:

- Work Core menentukan identitas dan authority.
- Identity menentukan tenant dan membership.
- Capability menentukan kemampuan yang diperlukan.
- Existing runtime infrastructure menentukan provider yang tersedia.
- Evidence infrastructure mencatat hasil execution.

Tidak ada komponen yang berhak mengganti `workId` hanya karena workspace berpindah.

## **6. Execution Workspace lifecycle**

Saya merekomendasikan lifecycle konseptual berikut:

## **Workspace lifecycle**

1. **REQUESTED**

   Work membutuhkan execution environment.
2. **CONTEXT_RESOLVED**

   Tenant, actor, Work, permission, dan environment requirements sudah diperiksa.
3. **PROVISIONING**

   Provider menyiapkan environment.
4. **READY**

   Environment siap digunakan dan telah melewati readiness checks.
5. **EXECUTING**

   Human atau agent menjalankan pekerjaan.
6. **FINALIZING**

   Menyelesaikan operasi, menyimpan perubahan, dan menstabilkan hasil.
7. **VERIFICATION**

   Pemeriksaan test, security, evidence, dan acceptance.
8. **ACCEPTED / RETAINED**

   Hasil diterima atau environment dipertahankan untuk investigasi.
9. **ARCHIVED**

   Environment dapat dihentikan dan resource dibersihkan.

Exception path

**PROVISIONING_FAILED / CLEANUP_FAILED / RECOVERY_REQUIRED**

Failure path tidak boleh menghilangkan Work identity maupun evidence.

Perbedaan mendasar dengan lifecycle Work:

| Work                               | Workspace                                      |
| ---------------------------------- | ---------------------------------------------- |
| Identitas durable                  | Identitas environment                          |
| Continuity authority               | Execution context                              |
| Tidak boleh hilang karena cleanup  | Dapat dihentikan dan diganti                   |
| Menyimpan hubungan dengan evidence | Menyediakan lokasi untuk menghasilkan evidence |
| Tidak bergantung pada provider     | Bergantung pada provider                       |

Jangan menjadikan lifecycle Workspace sebagai lifecycle kedua yang mengambil alih Work Core. Status di atas merupakan model untuk execution environment, bukan primitive state baru.

## **7. Isolation strategy: jangan selalu membuat workspace baru**

Salah satu kesalahan desain yang perlu dihindari adalah membuat isolated workspace untuk setiap pekerjaan.

Paperclip sendiri membedakan isolated workspace, reused workspace, dan primary workspace. Dokumentasinya juga memperingatkan bahwa isolasi memiliki biaya tambahan, termasuk dependency installation, runtime service, dan database migrations.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.paperclip.ing\&sz=32)

Paperclip Docs+1



Saya merekomendasikan policy matrix berikut.

| Jenis pekerjaan                | Strategi                                             |
| ------------------------------ | ---------------------------------------------------- |
| Read-only research             | Shared/read-only context                             |
| Document analysis              | Reuse environment dengan access controls             |
| Independent source-code change | Isolated worktree                                    |
| Concurrent feature development | Isolated per independent change                      |
| Related sequential work        | Reuse setelah finalization                           |
| Sensitive tenant operation     | Tenant-isolated environment                          |
| Production operation           | Controlled environment dengan explicit authorization |
| Long-running agent work        | Persistent environment dengan checkpoint             |

Untuk EOS, pemilihan strategi harus mempertimbangkan lima faktor:

1. Sensitivitas data.
2. Risiko perubahan.
3. Concurrency.
4. Resource cost.
5. Continuity and recovery requirements.

### **Git worktree sebagai provider awal**

Git sudah menyediakan kemampuan multiple working trees yang berbagi repository object database, tetapi masing-masing memiliki working directory dan state tertentu. Git juga menyediakan operasi add, list, lock, move, remove, dan prune.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://git-scm.com\&sz=32)

git-worktree Documentation+1



[git worktreeでAI時代の並列開発を試す。Codexに別ブランチを同時に任せるには | araisun.com](https://images.openai.com/static-rsc-4/Dyk8D0wW-G1AhVCEqkOgjkCidS-oIwUy8_U6PahGphpLLNtBPNohg_zJOZ6yQzpRNX-tDyWIsT8Rm0b9BGkTe-7MlQGa1SN4PIFSFvgtFjDlFOGr3mcphaAICS-RFIIn6rX8uv_uFfceULS332LpjpI3hqdAvyRjuMiKmEmCBCo?purpose=inline)

[araisun.com](https://araisun.com/git-worktree-parallel-ai-codex/?utm_source=chatgpt.com)

Ini membuat Git worktree menarik sebagai execution provider awal EOS:

- Tidak memerlukan full clone untuk setiap pekerjaan.
- Mendukung branch isolation.
- Memungkinkan beberapa checkout bekerja bersamaan.
- Mempermudah eksperimen dan review.

Tetapi Git worktree bukan security sandbox. Isolasi filesystem, process, secrets, network, dan database harus ditangani oleh lapisan lain.

## **8. Security & governance: batas yang tidak boleh dilanggar**

Universal Workspace akan menjadi lapisan berisiko tinggi apabila memiliki akses terhadap repository, database, credentials, dan runtime services.

Karena itu, saya menetapkan enam invariant desain.

| ID     | Invariant                                                                                            |
| ------ | ---------------------------------------------------------------------------------------------------- |
| UWS-01 | Workspace tidak dapat mengubah atau mengganti logical Work identity                                  |
| UWS-02 | Workspace access selalu tunduk pada tenant dan actor authority                                       |
| UWS-03 | Provider tidak boleh memperoleh permission di luar scope Work                                        |
| UWS-04 | Cleanup tidak boleh menghapus evidence yang belum dipersist                                          |
| UWS-05 | Resume harus merekonstruksi konteks dari authoritative records, bukan mengandalkan folder lokal saja |
| UWS-06 | Workspace tidak boleh menjadi sumber kebenaran alternatif untuk Work state                           |

Tambahan penting: credential isolation, network egress control, resource quota, process termination, secret redaction, dan audit logging harus menjadi bagian dari provider security controls.

**Human approval tetap wajib untuk tindakan yang memerlukan authorization eksplisit.** Agent tidak boleh mendapatkan kewenangan lebih besar hanya karena memiliki akses ke workspace.

## **9. Roadmap implementasi EOS yang saya rekomendasikan**

Berikut prioritas strategis saya.

| Phase | Pekerjaan                                                  | Prioritas   | Mutasi           |
| ----- | ---------------------------------------------------------- | ----------- | ---------------- |
| P0    | Current architecture inventory dan semantic boundary audit | Critical    | Read-only        |
| P1    | Map existing capabilities/providers                        | Critical    | Read-only        |
| P2    | Define Universal Workspace contracts dan policies          | High        | Design only      |
| P3    | Validate one existing provider end-to-end                  | High        | Controlled pilot |
| P4    | Validate continuity, recovery, security, assurance         | High        | Controlled pilot |
| P5    | Expand provider coverage                                   | Conditional | Authorized       |
| P6    | Federation across human/agent interfaces                   | Long-term   | Authorized       |

### **P0 — Apa yang harus diperiksa sebelum coding?**

- Existing Workspace Identity.
- Existing ExecutionContext.
- Existing Work continuity.
- Existing RuntimeIsolationService.
- Existing RuntimeContinuityService.
- Existing tenant isolation.
- Existing authorization boundary.
- Existing provider and adapter implementation.
- Existing evidence and recovery mechanism.

Tujuannya menemukan apa yang sudah tersedia dan dapat digunakan ulang.

Saya tidak ingin kita membuat `workspace-manager`, `workspace-orchestrator`, `workspace-fabric-engine`, atau `universal-workspace-core` sebelum membuktikan adanya gap yang tidak dapat ditangani infrastruktur yang sudah ada.

## **10. Keputusan arsitektur akhir**

# **EOS Universal Workspace**

Strategic direction — recommended

**Universal Workspace = unified execution-context experience over existing EOS capabilities.**

**Tidak menjadi:**

- Core primitive baru.
- Pengganti Work Core.
- Duplikat orchestrator.
- Pengganti Identity Workspace.
- Pemilik state bisnis.
- Sistem pengelolaan project baru.

**Menjadi:**

- Unified workspace resolution.
- Execution environment abstraction.
- Isolation and provider selection policy.
- Runtime continuity integration.
- Evidence-preserving finalization.
- Provider interoperability.

### **Target architectural invariants**

| Area                    | Target                  |
| ----------------------- | ----------------------- |
| New core primitives     | 0                       |
| Duplicate orchestrators | 0                       |
| Work identity authority | Work Core only          |
| Capability reuse        | 100% target             |
| Provider lock-in        | Avoided                 |
| Workspace cleanup       | Safe and evidence-aware |
| Work continuity         | Preserved               |
| Security authority      | Existing EOS authority  |

### **Prioritas strategis saya**

Saya tidak merekomendasikan langsung membangun Universal Workspace Fabric.

Saya merekomendasikan tiga pekerjaan pertama:

1. **Workspace Reality Inventory** — petakan semua implementasi Workspace yang benar-benar ada pada current HEAD.
2. **Workspace Semantic & Ownership Map** — tentukan setiap Workspace yang ada, pemilik authority-nya, lifecycle-nya, dan relasinya dengan Work.
3. **Execution Workspace Provider Assessment** — petakan provider, isolation, persistence, recovery, dan evidence yang sudah tersedia.

Baru setelah ketiganya selesai, kita dapat menentukan apakah dibutuhkan resolver tambahan, kontrak integrasi, atau cukup komposisi capability yang sudah ada.

**Kesimpulan saya: EOS tidak membutuhkan lebih banyak jenis Workspace. EOS membutuhkan satu model universal yang mampu menghubungkan berbagai environment tanpa mengorbankan satu sumber kebenaran untuk Work.**

Itulah evolusi dari `workspace/*` menuju EOS Universal Workspace.

## **Referensi web**

1. [Paperclip — Execution Workspaces](https://docs.paperclip.ing/guides/projects-workflow/workspaces/?utm_source=chatgpt.com) — isolasi, reuse, runtime, lifecycle, dan cleanup.
2. [Paperclip — Workspace architecture and modes](https://github.com/paperclipai/paperclip-docs/blob/main/docs/guides/projects-workflow/workspaces.md?utm_source=chatgpt.com) — hubungan execution workspace dengan project dan task.
3. [Git — git-worktree documentation](https://git-scm.com/docs/git-worktree?utm_source=chatgpt.com) — multiple working trees dan operasi lifecycle.
4. [Git — Repository layout](https://git-scm.com/docs/gitrepository-layout?utm_source=chatgpt.com) — shared versus per-worktree repository metadata.