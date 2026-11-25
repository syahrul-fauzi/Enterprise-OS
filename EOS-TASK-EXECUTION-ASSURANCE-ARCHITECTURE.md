# **EOS TASK EXECUTION & ASSURANCE ARCHITECTURE**

Context Deep Dive · Architecture Strategy · Technical Blueprint · 23 November 2026



STRATEGIC DIRECTION — RECOMMENDED

FROZEN CORE PRESERVATION



> **Task Package as Execution Context. Watchdog as Independent Assurance. Work remains the Authority.**

Dokumen ini menetapkan arah strategis EOS untuk mengembangkan cara pekerjaan didefinisikan, dipindahkan antar-agent, dieksekusi, diverifikasi, dan dipertanggungjawabkan.

Ini bukan proposal untuk membuat Task Management Platform baru.

Ini juga bukan pembukaan kembali keputusan EOS Task Governance yang sudah ditutup.

Tujuannya adalah membangun kemampuan baru pada lapisan operasional EOS tanpa menggandakan semantic authority, execution lifecycle, maupun Evidence Registry yang sudah ada.

# **PART I — STRATEGIC CONTEXT**

## **1. Executive thesis**

Selama ini, banyak sistem agentic menggunakan Task sebagai objek utama untuk mengatur seluruh aktivitas.

Pendekatan tersebut sering menggabungkan:

- Identitas pekerjaan.
- Instruksi agent.
- Assignment.
- Status.
- Execution.
- Retry.
- Dependency.
- Approval.
- Evidence.
- Monitoring.

Akibatnya, Task perlahan menjadi pusat authority.

EOS tidak seharusnya mengikuti pola tersebut.

EOS memiliki prinsip yang lebih kuat:

**Work adalah continuity authority.**

Task adalah representasi kontekstual dari kewajiban atau unit eksekusi. Ia bisa berubah, diganti, dipecah, dipindahkan, atau dieksekusi oleh runtime berbeda tanpa membuat identitas Work berubah.

Dengan demikian, EOS membutuhkan dua kemampuan tambahan:

1. **Task Execution Context:** memastikan agent memiliki konteks yang lengkap dan dapat direproduksi.
2. **Independent Execution Assurance:** memastikan hasil pekerjaan diverifikasi, bukan sekadar dipercaya berdasarkan klaim executor.

Dua kemampuan tersebut menghasilkan arsitektur:

# **EOS Task Execution & Assurance**

**WORK AUTHORITY**

Identity · Continuity · Ownership · Authorization

**TASK PACKAGE**

Objective · Instructions · Context · Contracts · Constraints

**EXECUTION**

Human · AI · System · Provider

**WATCHDOG**

Independent Verification

**EVIDENCE & CONTINUITY**

Provenance · Acceptance · Assurance · Work Continuity

## **2. The fundamental distinction**

Kita harus membedakan enam konsep yang sering dicampur dalam implementasi agentic.

| Concept      | Fundamental question                               | EOS responsibility     |
| ------------ | -------------------------------------------------- | ---------------------- |
| Work         | What must remain continuous?                       | Identity and authority |
| Project      | What larger objective organizes the work?          | Organizational context |
| Capability   | What can the system do?                            | Functional ability     |
| Task Package | What context is needed to perform this obligation? | Execution context      |
| Execution    | What actually happened?                            | Action and runtime     |
| Watchdog     | Can the claimed result be trusted?                 | Independent assurance  |

Evidence melintasi semua konsep tersebut sebagai dasar pembuktian.

### **2.1 Task is not Project Management**

Task Execution & Assurance bukan fitur Project Management.

Project dapat mengorganisasikan banyak Work, tetapi Task Package tidak harus dimiliki Project.

Task Package dapat:

- Digunakan oleh Capability.
- Menjadi konteks sebuah Work dalam Project.
- Digunakan pada operasi bisnis tanpa Project.
- Digunakan dalam engineering operations.
- Menjadi execution context untuk human maupun AI agent.

### **2.2 Task is not Capability**

Capability menjelaskan kemampuan yang dimiliki EOS.

Task Package menjelaskan pekerjaan yang perlu dilaksanakan menggunakan kemampuan tersebut.

Contoh:

- Capability: `document-verification`
- Task Package: `verify-customer-document`
- Execution: AI Agent memeriksa dokumen.
- Watchdog: memverifikasi hasil pemeriksaan.
- Evidence: hasil pemeriksaan, sumber dokumen, dan provenance.

Capability dapat digunakan berulang kali oleh berbagai Task Package.

### **2.3 Task is not Work**

Satu Work dapat memiliki beberapa Task Package sepanjang kebutuhan dan ownership-nya sah.

Task Package juga dapat diganti tanpa mengganti Work identity.

Inilah prinsip kontinuitas yang membedakan EOS dari sistem yang menjadikan task record sebagai identitas utama pekerjaan.

## **3. Research foundation — apa yang perlu dipelajari dari ekosistem lain?**

Ada tiga referensi penting dengan peran berbeda.

[Paperclip: Open-Source AI Agent Orchestration for Builders](https://images.openai.com/static-rsc-4/Agv0ukM2iWWLj5mSN3qD6eOxO-PJaP7-e3k4VxDJTHwxo3O_bucOVFyqCV8C1XF6qxvxOhYNS_GvOu3c98_h0yjxQnOlP-yvfB6tpsU0kygUvLkrqaOa1sPtiJj368nJv6GOc0FShJPcdvnbsj5f9D4DfLonrf_IEhxRNY6cX0U?purpose=inline)

**Paperclip — Task Watchdogs**

Menginspirasi pemeriksaan independen terhadap stopped work, subtree monitoring, dan pemulihan jalur kerja yang berhenti secara keliru.

[Task Watchdogs documentation](https://docs.paperclip.ing/guides/projects-workflow/task-watchdogs/?utm_source=chatgpt.com)

[Temporal 101: Introducing the Temporal Platform | Learn Temporal](https://images.openai.com/static-rsc-4/ThR67imJ8icnJxB0bYgkDdDP6GCdeBvvrPkRlFxeo_usESno6mw52UpYpcVoxP1CcYylQPE_HBQHI2JjFj7HsqM6Y7TUVN_HJIJt6bokd89dzlMGCs_6s2H1OsMuxlGrd1VVnxN8kcFbCUmXfHiCrjrHCqVUuQnvolyT8_2U0dg?purpose=inline)

**Temporal — Durable Execution**

Menginspirasi pemisahan Workflow, Activity, Task, Worker, Event History, retry, dan recovery.

[Tasks documentation](https://docs.temporal.io/tasks?utm_source=chatgpt.com) · [Durable Execution](https://docs.temporal.io/durable-execution?utm_source=chatgpt.com)

[World Wide Web Consortium Facts For Kids | DIY.org](https://images.openai.com/static-rsc-4/CFSyZ_oqLWEz-S-bU4PUuA-dsi5hKZr3vpnxXQzZFEzSEcm_9fp9Kau2OV5AQ7VhUEuVhTdAc8LiHtGu0w7sSb2Jiahaj4RkwhNQJuVLP4Q6Gq72fEioaQ1CliEOCgIiy323BmmVTBBULpWiG4xPXCZU3LAr_uDoMwCit63P_Xw?purpose=inline)

**W3C PROV-O — Provenance**

Menginspirasi pemisahan Entity, Activity, Agent dan hubungan provenance untuk menjelaskan siapa melakukan apa dan menghasilkan apa.

[W3C PROV-O specification](https://www.w3.org/TR/prov-o/?utm_source=chatgpt.com)

Ada juga satu referensi implementasi yang relevan:

**OpenAI Agents SDK**

- Guardrails untuk validasi otomatis.
- Human-in-the-loop untuk approval.
- Resumable state untuk melanjutkan run.
- Tracing untuk memeriksa tool calls, handoffs, dan guardrail events.

Referensi: [Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals?utm_source=chatgpt.com) dan [Integrations and observability](https://developers.openai.com/api/docs/guides/agents/integrations-observability?utm_source=chatgpt.com).

**Kesimpulan riset:** EOS sebaiknya mengambil prinsip yang berbeda dari setiap referensi, bukan menyalin keseluruhan arsitekturnya.

Temporal tidak otomatis menjadi execution authority EOS. Paperclip tidak otomatis menjadi governance authority EOS. Agents SDK tidak otomatis menjadi runtime wajib EOS.

# **PART II — CORE ARCHITECTURE**

## **4. Task Package: portable execution context**

### **4.1 Definition**

**EOS Task Package** adalah struktur instruksi dan konteks pekerjaan yang dapat dibaca, divalidasi, dipindahkan, dan digunakan oleh executor yang berbeda tanpa kehilangan keterkaitan dengan Work authority.

Package bukan:

- Database Task.
- Work identity.
- Execution runtime.
- Authorization token.
- Source of truth status.
- Pengganti EOS Skills.

Package adalah *portable execution contract*.

### **4.2 Design objectives**

| Objective            | Expected property                              |
| -------------------- | ---------------------------------------------- |
| Portability          | Bisa digunakan oleh human dan agent berbeda    |
| Reproducibility      | Konteks dan versi instruksi dapat ditelusuri   |
| Authority binding    | Terhubung ke Work yang valid                   |
| Capability alignment | Menggunakan capability yang tepat              |
| Safety               | Tidak memberikan permission melalui prompt     |
| Verifiability        | Acceptance dan evidence requirements eksplisit |
| Replaceability       | Executor dapat diganti tanpa mengganti Work    |

### **4.3 Proposed package structure**

Struktur minimum yang direkomendasikan:

```
tasks/
└── onboarding/
    ├── TASK.md
    └── documents/
        └── brief.md
```

Struktur yang lebih lengkap hanya digunakan ketika dibutuhkan:

```
tasks/
└── onboarding/
    ├── TASK.md
    ├── documents/
    │   └── brief.md
    ├── contracts/
    │   └── acceptance.md
    ├── evidence/
    │   └── evidence-index.yaml
    └── governance/
        └── watchdog.md
```

Jangan menganggap semua subdirektori wajib ada.

### **4.4 File responsibilities**

| File          | Responsibility                              |
| ------------- | ------------------------------------------- |
| `TASK.md`     | Tujuan, scope, instructions, Work reference |
| `documents/`  | Brief, domain context, reference documents  |
| `contracts/`  | Acceptance requirements dan constraints     |
| `evidence/`   | Referensi ke bukti dalam EOS                |
| `governance/` | Watchdog mandate dan assurance policy       |

**Penting:** `evidence-index.yaml` bukan Evidence Registry baru. Ia hanya dapat menjadi index atau pointer ke evidence yang sudah dikelola oleh mekanisme EOS.

### **4.5 TASK.md canonical contract**

Berikut desain kontrak yang direkomendasikan untuk tahap berikutnya.

```

---
schema_version: "1.0"
package_type: "eos.task-package"

identity:
  package_id: "<stable-package-reference>"
  package_version: "1.0.0"
  work_ref: "<canonical-work-id>"
  capability_ref: "<capability-reference>"
  tenant_ref: "<tenant-reference>"

execution:
  objective: "Complete the authorized onboarding scope"
  mode: "human-or-agent"
  executor_constraints: []
  context:
    - "documents/brief.md"

acceptance:
  contract_ref: "contracts/acceptance.md"

assurance:
  watchdog_enabled: false
  policy_ref: "governance/watchdog.md"

---

# TASK: User Onboarding

## 1. Objective
Describe the required outcome.

## 2. Business Context
Explain why this work is required.

## 3. Scope
List authorized activities.

## 4. Exclusions
List actions that are not authorized.

## 5. Preconditions
List required approvals, dependencies,
and capability availability.

## 6. Execution Instructions
Describe the expected execution process.

## 7. Authority Boundaries
- Follow the referenced Work authority.
- Do not infer permissions from this package.
- Do not bypass human approval.
- Escalate conflicting authority.

## 8. Acceptance Criteria
See contracts/acceptance.md.

## 9. Evidence Requirements
Use the existing EOS Evidence Registry.

## 10. Completion
Completion must be supported by verifiable evidence.
Executor assertions alone are insufficient.

```

### **4.6 Package integrity and versioning**

Package version harus dibedakan dari Work version dan Execution version.

Contoh:

| Identifier        | Meaning                        |
| ----------------- | ------------------------------ |
| `work_ref`        | Identitas Work                 |
| `package_id`      | Identitas paket konteks        |
| `package_version` | Versi instruksi                |
| `execution_id`    | Identitas satu execution       |
| `assurance_id`    | Identitas pemeriksaan watchdog |
| `evidence_ref`    | Referensi bukti                |

Ketika `TASK.md` berubah, tidak berarti Work berubah.

Namun perubahan yang memengaruhi acceptance, scope, atau authority harus melewati validasi sesuai kebijakan Work yang berlaku.

### **4.7 Task Package vs EOS Skill**

Ini merupakan boundary yang sangat penting.

| EOS Skill                                  | Task Package                                    |
| ------------------------------------------ | ----------------------------------------------- |
| Defines how an agent performs a capability | Defines what a particular unit of work requires |
| Reusable expertise                         | Contextual work contract                        |
| Capability and triggers                    | Objective and acceptance                        |
| Agent-oriented                             | Work-oriented                                   |
| May be invoked repeatedly                  | Versioned for a particular work context         |

Contoh:

```
EOS Skill:
  eos-evidence-engine

Task Package:
  onboarding/verify-customer-identity

Execution:
  AI Agent invokes eos-evidence-engine

Assurance:
  Watchdog checks evidence and acceptance
```

Task Package tidak boleh menduplikasi manifest, triggers, atau capabilities yang sudah didefinisikan dalam EOS Skills.

## **5. Work Binding — the authority relationship**

Ini adalah pusat dari seluruh arsitektur.

### **5.1 Authority flow**

```
Canonical Work
      |
      v
Resolve Work Authority
      |
      v
Validate Tenant & Ownership
      |
      v
Load Task Package
      |
      v
Validate Scope & Preconditions
      |
      v
Authorize Execution
```

Tidak boleh ada jalur seperti:

```
TASK.md
   |
   v
Agent decides permissions
   |
   v
Direct execution
```

### **5.2 Binding invariants**

1. `work_ref` harus mengarah ke Work yang benar-benar ada.
2. Tenant harus berasal dari trusted authority, bukan klaim package.
3. Executor harus memiliki authority yang valid.
4. Package tidak boleh memperluas scope Work.
5. Watchdog tidak boleh memperoleh permission hanya karena memiliki akses membaca package.
6. Perubahan Work authority harus diverifikasi ulang sebelum side effect.

### **5.3 Work continuity example**

**One Work — Multiple Execution Contexts**

**WORK-ONBOARDING-001**

Canonical identity remains stable

**Package A**

Document collection

**Package B**

Identity validation

**Package C**

Compliance review

**One continuous Work**

Multiple packages and executions, one authority

Ini contoh relasi konseptual. Apakah satu Work memiliki satu atau beberapa Task Package harus ditentukan berdasarkan existing Work contracts dan ownership, bukan asumsi universal.

# **PART III — EXECUTION ARCHITECTURE**

## **6. Execution: replaceable by design**

Execution merupakan tindakan aktual oleh executor.

Executor dapat berupa:

- Human operator.
- AI agent.
- Specialist agent.
- External SaaS.
- Robot atau edge device.
- Service atau integration provider.

### **6.1 Execution contract**

Setiap execution harus dapat menjawab:

| Field             | Question                             |
| ----------------- | ------------------------------------ |
| Work reference    | Work mana yang dikerjakan?           |
| Package reference | Instruksi versi mana yang digunakan? |
| Executor identity | Siapa yang menjalankan?              |
| Authority         | Mengapa executor berhak menjalankan? |
| Capability        | Kemampuan apa yang digunakan?        |
| Start and end     | Kapan execution berlangsung?         |
| Outcome           | Apa yang terjadi?                    |
| Evidence          | Apa bukti hasilnya?                  |

Ini adalah informasi yang harus tersedia melalui existing execution/evidence contracts jika sudah didukung. Bukan daftar field yang otomatis harus ditambahkan ke Core.

### **6.2 Execution lifecycle vs Task Package lifecycle**

Jangan mencampurkan keduanya.

**Task Package lifecycle:**

```
DRAFT
  |
  v
VALIDATED
  |
  v
AVAILABLE
  |
  v
SUPERSEDED / RETIRED
```

**Execution lifecycle:**

```
REQUESTED
  |
  v
AUTHORIZED
  |
  v
RUNNING
  |
  +----> SUCCEEDED
  |
  +----> FAILED
  |
  +----> CANCELLED
  |
  +----> INTERRUPTED
```

Diagram tersebut merupakan lifecycle konseptual. Implementasi harus memanfaatkan lifecycle existing dan tidak membuat state machine kedua jika boundary saat ini sudah mencukupi.

Temporal memberikan contoh penting: Task adalah unit pekerjaan yang diberikan kepada Worker, sedangkan Workflow Execution memiliki durable history dan Activity Execution mengelola satu tindakan beserta retry-nya. Ini menunjukkan bahwa Task, Execution, dan keseluruhan proses tidak perlu menjadi satu konsep.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.temporal.io\&sz=32)

Temporal Documentation+2



### **6.3 Execution reliability**

Lima properti harus diperiksa:

1. Idempotency.
2. Retry safety.
3. Cancellation.
4. Recovery after interruption.
5. Tenant isolation.

Jangan menyamakan retry dengan recovery.

Retry berarti mencoba kembali tindakan yang gagal. Recovery berarti merekonstruksi keadaan dan jalur kelanjutan yang sah.

Temporal menjelaskan bahwa durable execution memerlukan history dan state yang dipersistenkan agar proses dapat dilanjutkan setelah kegagalan.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.temporal.io\&sz=32)

Temporal Documentation+1



EOS tidak harus membangun Temporal-like runtime untuk memperoleh manfaat tersebut. Kita harus lebih dahulu memeriksa kemampuan existing.

## **7. Independent Watchdog Architecture**

### **7.1 Definition**

**EOS Task Watchdog** adalah mekanisme assurance yang memeriksa kondisi berhentinya pekerjaan, mengevaluasi klaim executor terhadap evidence, dan menentukan apakah pekerjaan benar-benar selesai, menunggu secara sah, perlu dilanjutkan, atau membutuhkan eskalasi.

Watchdog bukan executor kedua.

Watchdog bukan pemilik Work.

Watchdog bukan approval authority.

### **7.2 Paperclip principle**

Paperclip mendeskripsikan watchdog yang memeriksa satu issue beserta descendants-nya ketika seluruh subtree berhenti dan tidak ada jalur kerja aktif.

Ia melakukan second-pass verification tanpa sekadar menjalankan ulang assignee sebelumnya.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.paperclip.ing\&sz=32)

Paperclip Docs+1



EOS dapat mengadopsi prinsip tersebut dengan satu penyesuaian fundamental:

**Watched scope EOS harus diturunkan dari authority Work dan relasi pekerjaan yang sah, bukan dari folder atau nama Task Package.**

### **7.3 Watchdog architecture**

## **Independent Assurance Pipeline**

**1. Work & Scope Resolver**

Resolve canonical Work, tenant, ownership, and watched scope.

**2. Stopped-State Detector**

Detect whether the watched scope has no valid live execution path.

**3. Evidence Reconciliation**

Compare execution claims, acceptance, approvals, dependencies, and evidence.

**4. Assurance Classification**

Verified completion, legitimate wait, false completion, recoverable stop, escalation.

**5. Authority-Bounded Disposition**

Accept evidence, recommend recovery, or escalate to accountable authority.

### **7.4 Watchdog outcomes**

| Outcome               | Meaning                                       | Permitted disposition   |
| --------------------- | --------------------------------------------- | ----------------------- |
| `VERIFIED_COMPLETE`   | Acceptance dan evidence terpenuhi             | Submit assurance result |
| `LEGITIMATE_WAIT`     | Waiting atas dependency/approval yang valid   | Preserve wait           |
| `FALSE_COMPLETION`    | Klaim tidak didukung bukti                    | Flag finding            |
| `RECOVERABLE_STOP`    | Pekerjaan berhenti tetapi masih ada jalur sah | Recommend recovery      |
| `ESCALATION_REQUIRED` | Dibutuhkan authority manusia                  | Escalate                |

Watchdog tidak boleh mengubah status Work menjadi complete hanya berdasarkan hasil evaluasinya.

### **7.5 Independent does not mean unrestricted**

Independence berarti pemeriksaan tidak bergantung sepenuhnya pada klaim executor.

Itu bukan berarti watchdog memiliki authority tanpa batas.

| Operation                      | Watchdog authority              |
| ------------------------------ | ------------------------------- |
| Read authorized package        | Allowed                         |
| Inspect execution result       | Allowed                         |
| Validate acceptance            | Allowed                         |
| Inspect evidence               | Allowed                         |
| Record assurance finding       | Allowed                         |
| Recommend next action          | Allowed                         |
| Restart execution              | Requires separate authorization |
| Reassign executor              | Requires separate authorization |
| Change Work authority          | Forbidden                       |
| Approve financial/legal action | Forbidden                       |
| Override human approval        | Forbidden                       |

Paperclip juga menegaskan bahwa watchdog authority harus ditegakkan oleh server berdasarkan konfigurasi dan scope yang tersimpan; prompt tidak dapat memperluas haknya.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub



OpenAI Agents SDK memberikan prinsip yang sejalan: guardrails melakukan validasi otomatis, sedangkan human review menghentikan run sampai keputusan approval dibuat.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developers.openai.com\&sz=32)

OpenAI API



### **7.6 Watchdog trigger model**

EOS sebaiknya tidak menjalankan watchdog terus-menerus.

Trigger yang relevan:

- Seluruh watched scope berhenti.
- Tidak ada live execution yang dapat melanjutkan pekerjaan.
- Completion claim belum memiliki acceptance evidence.
- Ada kegagalan yang dapat dipulihkan.
- Ada perubahan material pada dependency atau evidence.
- Ada escalation event yang memerlukan assurance.

Jangan menjalankan watchdog hanya karena satu agent selesai satu langkah jika pekerjaan keseluruhan masih aktif.

### **7.7 Stopped-state deduplication**

Review yang sama tidak perlu dieksekusi berulang kali jika kondisi material tidak berubah.

Konsep fingerprint:

```
Review identity =
  canonical Work
  + watched scope
  + stopped-state revision
  + evidence snapshot revision
  + watchdog policy version
```

Ketentuan:

- Identical stopped state: reuse prior review disposition jika masih valid.
- Material change: trigger a new review.
- Policy change: reassess sesuai kebijakan.
- Stale evidence: jangan menerima hasil lama tanpa validasi ulang.
- Duplicate invocation: idempotent.

Ini adalah desain deduplication, bukan rekomendasi membuat primitive Core baru.

## **8. Evidence-first completion**

Ini adalah bagian paling penting dari EOS Task Assurance.

Kita harus membedakan tiga hal:

**Execution success**

Sistem berhasil menjalankan tindakan.

**Acceptance success**

Hasil memenuhi kriteria penerimaan.

**Business outcome verified**

Outcome yang relevan telah dibuktikan melalui sumber evidence yang sah.

Contoh:

AI Agent berhasil mengirim dokumen onboarding.

- Execution success: dokumen berhasil diunggah.
- Acceptance success: format dan kelengkapan dokumen memenuhi kontrak.
- Business outcome verified: identitas pelanggan telah diverifikasi oleh pihak yang berwenang.

Ketiga tahap tersebut tidak otomatis memiliki hasil yang sama.

### **8.1 Evidence classification**

| Evidence class      | Example                                  |
| ------------------- | ---------------------------------------- |
| Execution evidence  | Run result, tool output                  |
| Technical evidence  | Test result, API response                |
| Business evidence   | Approved record, verified document       |
| Human evidence      | Approval, signed decision                |
| Security evidence   | Scan report, policy evaluation           |
| Provenance evidence | Actor, timestamp, source, transformation |

### **8.2 Provenance model**

W3C PROV-O membedakan Entity, Activity, dan Agent. Model tersebut berguna untuk merekonstruksi asal-usul bukti dan tanggung jawab tindakan.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.w3.org\&sz=32)

w3.org



EOS dapat memanfaatkan pola ini:

```
Work
  |
  +-- Task Package
  |
  +-- Execution
  |     |
  |     +-- Actor
  |     +-- Capability
  |     +-- Runtime
  |
  +-- Activity Records
  |
  +-- Evidence
  |
  +-- Watchdog Assurance
```

Jangan menjadikan diagram ini alasan untuk membuat ulang provenance subsystem jika EOS sudah memiliki mekanisme yang sesuai.

# **PART IV — CAPABILITY AND REPOSITORY STRATEGY**

## **9. Relationship with Project and Capability**

### **9.1 Task is independent of Project Management**

EOS Task Execution & Assurance tidak harus berada di bawah Project.

Tiga pola penggunaan:

**Pattern A — Capability-driven**

Task tanpa Project

```
Capability: Compliance
    |
    +-- Task Package: Verify Document
    +-- Task Package: Assess Risk
```

**Pattern B — Project-associated**

Task Package digunakan oleh Work dalam Project

```
Project: Customer Transformation
    |
    +-- Work: Onboarding
            |
            +-- Task Package: Collect Documents
            +-- Task Package: Verify Identity
```

**Pattern C — Operational**

Task tanpa Project dan tanpa capability-specific package ownership

```
Work: Production Incident
    |
    +-- Task Package: Diagnose
    +-- Task Package: Validate Recovery
    +-- Watchdog: Verify Resolution
```

Ketiganya dapat menggunakan protokol package dan assurance yang sama.

### **9.2 Repository placement**

Ada tiga kemungkinan lokasi.

| Location                     | Kapan digunakan                           |
| ---------------------------- | ----------------------------------------- |
| `capabilities/<name>/tasks/` | Package dimiliki capability               |
| `tasks/<name>/`              | Package dikelola secara lintas capability |
| `experiments/<name>/tasks/`  | Package untuk eksperimen/pilot            |

**Rekomendasi EOS:** ownership menentukan lokasi.

Jangan memaksakan semua Task ke satu root directory. Jangan pula membuat direktori `tasks/` di setiap capability jika belum ada kebutuhan.

Contoh yang lebih konkret:

```
capabilities/
└── compliance/
    ├── contracts/
    ├── implementation/
    ├── skills/
    └── tasks/
        └── document-verification/
            └── TASK.md
```

Jika package dimiliki lintas capability:

```
tasks/
└── customer-onboarding/
    ├── TASK.md
    └── documents/
        └── brief.md
```

### **9.3 Task Package discovery**

Discovery harus berorientasi kepada Work dan capability.

Alur konseptual:

```
Work requests execution
        |
        v
Resolve authorized capability
        |
        v
Discover compatible package
        |
        v
Validate package reference/version
        |
        v
Validate Work authority
        |
        v
Execute
```

Jangan membuat global Task registry baru sebelum memastikan existing capability registry atau filesystem discovery mechanism tidak dapat memenuhi kebutuhan ini.

## **10. Integration strategy with existing EOS**

Ini bagian yang menentukan apakah desain benar-benar Better EOS atau hanya menambah lapisan baru.

| EOS existing area      | Integration responsibility                          | Non-goal                                   |
| ---------------------- | --------------------------------------------------- | ------------------------------------------ |
| `work-core`            | Resolve canonical Work identity and authority       | Tidak membuat Task authority               |
| Authorization          | Validasi actor, tenant, permission                  | Tidak mempercayai frontmatter              |
| Execution capabilities | Menjalankan authorized actions                      | Tidak membuat execution engine baru        |
| EOS Skills             | Menyediakan reusable agent abilities                | Tidak membuat skill duplication            |
| Evidence Registry      | Mencatat evidence dan provenance                    | Tidak membuat evidence database            |
| Activity mechanisms    | Merekam tindakan                                    | Tidak membuat activity subsystem kedua     |
| Orchestration          | Trigger execution dan assurance                     | Tidak membangun scheduler baru             |
| Observability          | Trace execution dan assurance                       | Tidak menyamakan telemetry dengan evidence |
| `atomicClaim`          | Hanya untuk ownership/claim transitions yang sesuai | Tidak dijadikan generic task lock          |

### **10.1 Existing Task implementations**

Audit sebelumnya sudah mengidentifikasi beberapa representasi Task dengan ownership berbeda.

Strategi berikut harus dipertahankan:

| Existing implementation | Treatment                                              |
| ----------------------- | ------------------------------------------------------ |
| `TaskIsolationSession`  | Preserve as execution isolation context                |
| `AIAgentTask`           | Preserve within AI agent execution ownership           |
| `RufloExecutedTask`     | Preserve as provider-specific execution representation |
| `WorkPlanProposal`      | Preserve as reasoning proposal                         |
| Legacy AI Tasks UI      | Preserve disabled state unless separately authorized   |

Task Package bukan pengganti kelima implementasi tersebut.

Ia menjadi lapisan konteks yang dapat digunakan oleh implementasi yang memang membutuhkannya.

### **10.2 Integration boundary**

Contoh hubungan:

```
TASK.md
   |
   v
Package Validation
   |
   v
Work Authority Resolution
   |
   v
Existing Execution Capability
   |
   v
Existing Evidence Mechanism
   |
   v
Watchdog Assurance
```

Jangan membangun jalur kedua untuk authorization, execution, dan evidence.

# **PART V — SECURITY, GOVERNANCE & RELIABILITY**

## **11. Security threat model**

Task Package adalah input yang harus diperlakukan sebagai untrusted content.

Risiko utama:

| Threat                        | Potential impact                    | Required control                       |
| ----------------------------- | ----------------------------------- | -------------------------------------- |
| Prompt injection in documents | Agent melakukan aksi di luar scope  | Input isolation and policy enforcement |
| Tenant spoofing               | Cross-tenant access                 | Trusted tenant resolution              |
| Work reference manipulation   | Unauthorized Work access            | Server-side Work validation            |
| Package tampering             | Execution with altered instructions | Version and integrity checks           |
| Evidence tampering            | False completion                    | Provenance and source validation       |
| Watchdog privilege escalation | Unauthorized mutation               | Bounded server-side authority          |
| Replay                        | Duplicate side effects              | Idempotency and deduplication          |
| Stale approval                | Invalid authorization               | Approval validity checks               |
| Secret exposure               | Credential compromise               | Secret scanning and access controls    |

### **11.1 Trust hierarchy**

Urutan kepercayaan yang direkomendasikan:

1. Trusted EOS authorization and policy enforcement.
2. Canonical Work authority.
3. Validated evidence from trusted sources.
4. Validated package contract.
5. Executor output and claims.
6. Untrusted external documents and prompts.

Agent output bukan authority.

Task Package bukan security boundary.

Watchdog prompt bukan permission boundary.

### **11.2 Human decision preservation**

Sensitive operations harus berhenti sebelum side effect jika approval belum tersedia.

Contoh:

- Financial settlement.
- Legal acceptance.
- Production deployment.
- Security-sensitive changes.
- Irreversible external actions.

OpenAI's human-review model memberikan referensi implementasi: run dapat di-interrupt, menunggu approval, kemudian dilanjutkan dari state yang sama.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developers.openai.com\&sz=32)

OpenAI API+1



EOS dapat menerapkan prinsip tersebut melalui mekanisme approval yang sudah dimiliki, bukan membangun sistem approval kedua.

## **12. Reliability and recovery model**

Task Package dan Watchdog harus beroperasi dengan prinsip fail-safe.

### **12.1 Failure handling**

| Failure                     | Required behavior                    |
| --------------------------- | ------------------------------------ |
| Executor crash              | Preserve Work and execution evidence |
| Package unavailable         | Block execution safely               |
| Work authority unavailable  | Do not execute                       |
| Watchdog unavailable        | Preserve state; do not infer success |
| Evidence unavailable        | Do not accept unsupported completion |
| Approval timeout            | Remain pending/escalate              |
| Duplicate execution request | Enforce idempotency                  |
| Recovery fails              | Escalate, preserve evidence          |
| Tenant mismatch             | Reject                               |

### **12.2 Recovery is not automatic by default**

Kita harus membedakan:

- Recovery recommendation.
- Recovery authorization.
- Recovery execution.
- Recovery verification.

Keempatnya merupakan tahapan berbeda.

Contoh:

```
Watchdog detects stopped work
        |
        v
Recommend recovery
        |
        v
Resolve authority
        |
        v
Authorize recovery
        |
        v
Execute recovery
        |
        v
Verify result independently
```

Tidak ada hak untuk langsung mengeksekusi recovery hanya karena watchdog menemukan pekerjaan berhenti.

### **12.3 Watchdog independence**

Watchdog harus terpisah secara logis dari executor yang diperiksa.

Pemisahan dapat berupa:

- Distinct execution identity.
- Separate assurance context.
- Independent evidence evaluation.
- Different policy boundary.
- Auditable review disposition.

Namun tidak perlu membuat agent runtime baru jika existing agent capability sudah dapat memenuhi peran tersebut secara aman.

## **13. Observability and assurance**

Tracing dan evidence memiliki fungsi berbeda.

| Trace / telemetry                     | Evidence                                        |
| ------------------------------------- | ----------------------------------------------- |
| Menjelaskan apa yang terjadi          | Membuktikan klaim tertentu                      |
| Memuat tool calls dan execution spans | Memuat sumber dan hasil yang dapat diverifikasi |
| Berguna untuk debugging               | Berguna untuk acceptance dan accountability     |
| Bisa bersifat operasional             | Harus memiliki provenance yang sesuai           |

OpenAI Agents SDK menyediakan tracing untuk model calls, tool calls, handoffs, dan guardrails. Itu contoh observability yang berguna, tetapi trace tidak otomatis menjadi business evidence.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://developers.openai.com\&sz=32)

OpenAI API+1



### **13.1 Proposed assurance record**

Contoh record konseptual:

```
assurance:
  work_ref: "<canonical-work-id>"
  package_ref: "<package-id>"
  execution_ref: "<execution-id>"

  watchdog:
    policy_ref: "<watchdog-policy>"
    scope_ref: "<authorized-scope>"

  review:
    outcome: "VERIFIED_COMPLETE"
    findings: []
    evidence_refs: []
    reviewed_at: "<timestamp>"

  authority:
    reviewer_ref: "<authorized-reviewer>"
    decision_ref: "<decision-reference>"
```

Ini bukan usulan membuat tabel atau schema baru. Jika existing Evidence Registry dapat merepresentasikan informasi ini, gunakan existing contract.

# **PART VI — IMPLEMENTATION ROADMAP**

## **14. Vertical implementation strategy**

Implementasi harus berbasis satu vertical slice yang nyata.

Bukan membuat seluruh direktori, seluruh contract, seluruh agent, dan seluruh scheduler sekaligus.

RECOMMENDED EXECUTION SEQUENCE

| Phase | Workstream            | Expected output                        |
| ----- | --------------------- | -------------------------------------- |
| G0    | Architecture Baseline | Existing ownership and reuse map       |
| G1    | Task Package Contract | Validated minimal package              |
| G2    | Work Binding          | Trusted Work and tenant validation     |
| G3    | Execution Pilot       | One working vertical slice             |
| G4    | Watchdog Shadow Mode  | Independent assurance without mutation |
| G5    | Bounded Recovery      | Authorized recovery path               |
| G6    | Capability Adoption   | Reusable convention and governance     |

### **G0 — Architecture Baseline**

Objective: membuktikan apakah existing EOS sudah memiliki kemampuan yang diperlukan.

Audit target:

- Work authority resolution.
- Package discovery options.
- Execution contracts.
- Evidence registration.
- Skills integration.
- Authorization boundaries.
- Stopped-work detection.
- Recovery mechanisms.
- Existing observability.

Acceptance:

- Existing owner teridentifikasi.
- Semua integration point memiliki bukti.
- No duplicate primitive.
- No frozen-core expansion.
- No duplicate lifecycle.

### **G1 — Task Package Contract**

Objective: mendefinisikan kontrak minimum.

Deliverable:

- `TASK.md` schema/contract.
- Required metadata.
- Work reference validation.
- Capability reference.
- Scope and exclusions.
- Acceptance criteria.
- Evidence references.

Acceptance:

- Human-readable.
- Agent-readable.
- Versionable.
- Validatable.
- No authority embedded in Markdown.
- No duplicate Skill manifest.

### **G2 — Work Binding**

Objective: memastikan Task Package tidak dapat berjalan tanpa Work authority yang valid.

Acceptance:

- Invalid Work rejected.
- Tenant mismatch rejected.
- Unauthorized executor rejected.
- Package scope cannot exceed Work scope.
- Authority changes trigger revalidation.

### **G3 — Execution Pilot**

Objective: satu Task Package berhasil digunakan dalam pekerjaan nyata.

Pilot yang disarankan: customer onboarding atau document verification, jika capability tersebut tersedia dan pemiliknya menyetujui.

Acceptance:

- Execution succeeds.
- Context can be transferred to another authorized executor.
- Work identity remains unchanged.
- Evidence is registered.
- No duplicate lifecycle.

### **G4 — Watchdog Shadow Mode**

Objective: membuktikan independent assurance tanpa side effects.

Watchdog hanya membaca, membandingkan, mengklasifikasikan, dan melaporkan.

Acceptance:

- False completion detected.
- Legitimate waiting preserved.
- Evidence gaps identified.
- Stopped-state review deduplicated.
- Scope violations rejected.
- No unauthorized mutations.

### **G5 — Bounded Recovery**

Objective: memberikan recovery hanya pada operasi yang sudah diotorisasi.

Acceptance:

- Recovery permission explicit.
- Idempotency tested.
- Replay behavior tested.
- Human approvals preserved.
- Audit trail complete.
- Independent post-recovery verification.

### **G6 — Capability Adoption**

Objective: memperkenalkan convention kepada capability yang benar-benar membutuhkannya.

Acceptance:

- Ownership documented.
- Reuse proven.
- No mandatory global Task directory.
- No universal Task Core.
- No Project Management coupling.

## **15. Quality gates — enterprise readiness**

| Dimension                             | Acceptance target |
| ------------------------------------- | ----------------- |
| Work identity continuity              | 100%              |
| Tenant boundary violations            | 0                 |
| Unauthorized mutations                | 0                 |
| False completion accepted             | 0                 |
| Required evidence traceability        | 100% pilot        |
| Package reproducibility               | 100% pilot        |
| Duplicate reviews for identical state | 0                 |
| Duplicate side effects                | 0                 |
| Watchdog scope violations             | 0                 |
| Frozen Core delta                     | 0                 |
| Duplicate lifecycle engines           | 0                 |

Angka tersebut adalah target acceptance, bukan klaim hasil yang sudah dicapai.

### **15.1 Mandatory adversarial tests**

1. Package mengandung prompt injection.
2. Package menggunakan Work ID tenant lain.
3. Executor mengklaim complete tanpa evidence.
4. Watchdog mencoba melakukan action di luar scope.
5. Human approval belum tersedia.
6. Evidence berubah setelah assurance.
7. Runtime crash di tengah execution.
8. Recovery dipanggil dua kali.
9. Package version berubah ketika execution masih aktif.
10. Project atau Capability reference tidak valid.

## **16. War Room work breakdown**

Work ID berikut adalah kandidat usulan. Tidak ada yang dianggap sebagai canonical Work yang sudah terdaftar.

| Candidate Work ID                    | Objective                                    | Priority |
| ------------------------------------ | -------------------------------------------- | -------- |
| `EOS-TEA-G0-BASELINE-001`            | Existing architecture and reuse verification | P0       |
| `EOS-TEA-G1-PACKAGE-CONTRACT-001`    | Minimal Task Package contract                | P1       |
| `EOS-TEA-G2-WORK-BINDING-001`        | Trusted Work authority binding               | P1       |
| `EOS-TEA-G3-EXECUTION-PILOT-001`     | End-to-end execution pilot                   | P1       |
| `EOS-TEA-G4-WATCHDOG-SHADOW-001`     | Independent assurance                        | P2       |
| `EOS-TEA-G5-BOUNDED-RECOVERY-001`    | Authorized recovery                          | P3       |
| `EOS-TEA-G6-CAPABILITY-ADOPTION-001` | Reusable adoption                            | P4       |

**Dependency rule:** G0 harus membuktikan reuse dan ownership sebelum G1–G3 diimplementasikan. G4 menunggu pilot yang benar-benar berjalan. G5 tidak boleh dimulai sebelum G4 memiliki evidence memadai.

# **PART VII — FINAL ARCHITECTURE DECISION**

## **17. What EOS should build — and what it must not build**

# **Recommended Architecture**

ACCEPT AS STRATEGIC DIRECTION

| Architecture decision                            | Disposition |
| ------------------------------------------------ | ----------- |
| Work remains authority                           | ACCEPT      |
| Task Package as execution context                | ACCEPT      |
| Watchdog as independent assurance                | ACCEPT      |
| Evidence-driven completion                       | ACCEPT      |
| Runtime replaceability                           | ACCEPT      |
| Capability-specific package ownership            | ACCEPT      |
| Project-independent Task Packages                | ACCEPT      |
| Existing EOS primitive reuse                     | REQUIRED    |
| Universal Task Core                              | REJECT      |
| Generic Task Management Engine                   | REJECT      |
| Duplicate execution lifecycle                    | REJECT      |
| Unrestricted autonomous recovery                 | REJECT      |
| Mandatory `tasks/` directory in every capability | REJECT      |

### **17.1 Architecture boundaries**

| Layer               | Semantic responsibility         |
| ------------------- | ------------------------------- |
| Work Core           | Work identity and continuity    |
| Task Package        | Execution context               |
| Capability          | Functional ability              |
| Execution substrate | Actual action and runtime       |
| Watchdog            | Independent assurance           |
| Evidence Registry   | Verifiable accountability       |
| Project             | Optional organizational context |

### **17.2 The most important invariant**

> **Work remains continuous even when its Task Package, executor, runtime, capability implementation, and assurance mechanism change.**

Ini adalah alasan utama mengapa Task Package tidak boleh menjadi authority baru.

## **18. Strategic differentiation — why this is Better EOS**

| Conventional Task System            | Better EOS                                 |
| ----------------------------------- | ------------------------------------------ |
| Task is the central record          | Work is the continuity authority           |
| Task status drives everything       | Verified Work state drives decisions       |
| Agent self-reports completion       | Independent watchdog verifies              |
| Instructions live in prompts        | Portable Task Package                      |
| Executor is tightly coupled         | Executor is replaceable                    |
| Retry means rerun                   | Recovery is authority-controlled           |
| Logs are treated as proof           | Evidence has provenance                    |
| Project is the primary container    | Project is optional context                |
| Task lifecycle becomes a new engine | Existing execution capabilities are reused |

Dengan demikian, EOS tidak hanya mengatur pekerjaan yang harus dilakukan. EOS menjaga agar pekerjaan tetap dapat dilanjutkan, diperiksa, dan dipertanggungjawabkan meskipun executor atau lingkungan eksekusinya berubah.

## **19. Final strategic doctrine**

# **EOS TASK EXECUTION & ASSURANCE ARCHITECTURE**

## **The Work Continuity Doctrine**

**WORK**

The authority that preserves identity, ownership, and continuity.

**TASK PACKAGE**

The portable context that explains what must be executed, why, and under which constraints.

**EXECUTION**

The replaceable action performed by authorized human, AI, or system runtimes.

**WATCHDOG**

The independent assurance mechanism that challenges completion claims and detects invalid stops.

**EVIDENCE**

The verifiable basis for accountability, acceptance, and continuity.

# **Everything Can Change.**

# **Work Remains.**

## **20. Final recommendation to War Room**

Saya merekomendasikan agar Context Deep Dive ini menjadi **strategic reference untuk EOS Task Execution & Assurance Architecture**, dengan urutan keputusan berikut:

1. Pertahankan EOS Task Governance yang telah ditutup.
2. Tetapkan arsitektur ini sebagai arah desain, bukan authorization implementasi.
3. Mulai dengan G0 — audit reuse, ownership, dan integration points.
4. Setelah G0 diverifikasi, tentukan apakah package pilot perlu ditempatkan di `tasks/` atau di bawah capability owner.
5. Implementasikan satu pilot.
6. Jalankan Watchdog dalam Shadow Mode sebelum memberikan recovery authority.

IMPLEMENTATION NOT YET AUTHORIZED

Tidak ada direktori, schema, service, scheduler, agent, atau runtime baru yang perlu dibuat sekarang hanya berdasarkan dokumen ini.

### **Research references**

- [Paperclip — Task Watchdogs](https://docs.paperclip.ing/guides/projects-workflow/task-watchdogs/?utm_source=chatgpt.com) — stopped-work verification.
- [Paperclip — Task Watchdog Implementation Contract](https://github.com/paperclipai/paperclip/blob/master/doc/SPEC-implementation.md?utm_source=chatgpt.com) — scope and authority enforcement.
- [Temporal — Tasks](https://docs.temporal.io/tasks?utm_source=chatgpt.com) — Task and execution distinctions.
- [Temporal — Durable Execution](https://docs.temporal.io/durable-execution?utm_source=chatgpt.com) — execution recovery.
- [W3C — PROV-O](https://www.w3.org/TR/prov-o/?utm_source=chatgpt.com) — provenance architecture.
- [OpenAI — Guardrails and Human Review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals?utm_source=chatgpt.com) — automated validation and human approval.
- [OpenAI — Agent Tracing and Observability](https://developers.openai.com/api/docs/guides/agents/integrations-observability?utm_source=chatgpt.com) — execution observability.

**Final architectural position:**

EOS does not need another Task Engine. EOS needs a portable execution context and independent assurance around its existing Work authority and execution capabilities.

It is a new operational architecture built on existing EOS sovereignty—not a new source of semantic authority.&#x20;