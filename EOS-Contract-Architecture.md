EOS Contract Architecture — Deep Dive, Strategic Reorganization & Refactoring

Strategic opportunity identified
 Refactoring not yet authorized

Temuan workspace/contracts berpotensi mengubah arah evolusi EOS API Developer Experience secara signifikan.

Saya melihat sesuatu yang lebih fundamental daripada sekadar direktori berisi YAML:

EOS berpotensi sudah memiliki Contract Engineering Infrastructure yang dapat digunakan sebagai fondasi bersama untuk API, Capability, Product Composition, Transformation, Governance, dan Evidence.

Jika terbukti demikian, kita tidak perlu membangun sistem kontrak baru untuk API DX.

Namun, saya ingin mengoreksi satu asumsi sebelum kita mengambil keputusan reorganisasi:
Keberadaan formal contracts tidak otomatis membuktikan bahwa seluruh runtime implementation sudah mematuhi kontrak tersebut.

Kita perlu membedakan tiga hal:
1. Contract Authority — kontrak mana yang secara resmi menentukan aturan.
2. Runtime Implementation — implementasi yang menjalankan aturan tersebut.
3. Contract Conformance Evidence — bukti bahwa implementasi benar-benar memenuhi kontrak.
Ketiganya harus terhubung, tetapi tidak boleh dianggap identik.
1. Penemuan arsitektural: EOS mungkin sudah memiliki Contract Infrastructure
Dari inventaris yang Anda berikan, saya mengidentifikasi empat kelompok utama.
EOS Contract Architecture
01. Composition Contracts
- Product
- Experience
- Deployment
- Identity

02. Semantic & Information Contracts
- Constitution IR
- Decision IR
- Knowledge IR
- Evidence & Provenance Graph

03. Transformation Contracts
- ELS → EIR
- EIR → CAG
- CAG → TSIR
- TSIR → Runtime
- Runtime → Repository Proof

04. Governance Contracts
- Sprint Backlog
- Definition of Done
- Contract lifecycle
- Invariants and anti-patterns


Potential shared foundation: EOS Contract Engineering

Formal definition · Validation · Lifecycle · Conformance · Evidence


Ini memberikan peluang reuse yang lebih besar daripada membuat API-specific contract management.

Tetapi empat kelompok tersebut belum tentu mempunyai lifecycle, schema language, atau authority model yang identik. Kita harus mempertahankan perbedaan semantiknya.
2. Challenge: jangan menyamakan semua jenis kontrak
Saya ingin menguji tiga kesimpulan dari analisis sebelumnya.
A. Capability Registry belum tentu merupakan satu-satunya Contract Authority
Ada perbedaan antara:
- Formal architecture contracts di workspace/contracts.
- Runtime command definitions di Capability Registry.
- HTTP API contracts.
- Runtime validation schemas.
Keempatnya dapat saling berhubungan tanpa menjadi satu artefak yang sama.

Saya merekomendasikan authority matrix berikut:
Contract domain	Authority yang perlu diverifikasi
Constitution / Core	EOS constitutional contracts
Product composition	Product contracts
Experience composition	Experience contracts
Deployment	Deployment contracts
Identity	Identity contract dan runtime identity implementation
Capability command	Existing Capability Registry / command definition
HTTP interface	Governed API contract
Transformation	Transformation contracts
Evidence	Evidence and provenance contracts

Penting: Capability Registry dapat menjadi authority untuk runtime capability discovery, tetapi belum otomatis menjadi authority untuk seluruh formal contracts EOS.

Demikian pula, OpenAPI mendeskripsikan HTTP interface. Ia tidak otomatis menjadi authority atas business semantics EOS.

OpenAPI 3.2.1 secara eksplisit dirancang untuk membuat HTTP capabilities dapat ditemukan dan dipahami manusia maupun mesin. 

OpenAPI Initiative Publications+1

B. Lifecycle kontrak perlu lebih presisi
Lifecycle yang Anda identifikasi:

DRAFT → REVIEWED → VERIFIED → FROZEN

Bagus sebagai konsep, tetapi kita perlu memeriksa apakah status tersebut mempunyai definisi operasional yang konsisten.

Contohnya:
Status	Makna yang harus dibuktikan
DRAFT	Definisi belum disetujui
REVIEWED	Review governance selesai
VERIFIED	Validation dan conformance evidence tersedia
FROZEN	Perubahan hanya melalui controlled evolution

Ada satu hal yang perlu diperjelas:

VERIFIED tidak sama dengan FROZEN.

Kontrak dapat terverifikasi hari ini tetapi masih dapat berevolusi. Sebaliknya, kontrak frozen membutuhkan aturan perubahan dan compatibility policy.

Jangan menjadikan lifecycle sebagai sekadar label YAML.
C. Formal schema tidak otomatis menjamin runtime conformance
JSON Schema menyediakan mekanisme untuk mendeskripsikan dan memvalidasi struktur data. Namun dialect dan vocabulary yang digunakan harus diketahui agar interpretasi validator konsisten. 

Specification [#section]+1

Demikian pula, provider contract testing diperlukan untuk memeriksa apakah implementasi benar-benar memenuhi kontrak yang dipublikasikan. 

Pact Docs+1

Jadi, EOS membutuhkan hubungan yang dapat dibuktikan:
Formal Contract

What must be true

Runtime Implementation

What actually executes

Conformance Verification

Whether implementation satisfies contract

Evidence & Provenance

Why the result can be trusted


Inilah fondasi yang seharusnya kita manfaatkan untuk API DX.

3. Reorganization strategy — jangan langsung memindahkan file
Saya tidak menyarankan reorganisasi fisik workspace/contracts sekarang.

Kita perlu melakukan logical reorganization terlebih dahulu.

Target arsitektur konseptual:
EOS Contract Engineering Architecture
A. Foundational Contracts
- Constitution
- Identity
- Core semantic invariants

B. Domain Contracts
- Product
- Experience
- Deployment
- Capability

C. Interface Contracts
- HTTP / REST
- OpenAPI projections
- Command input/output
- External integration interfaces

D. Transformation Contracts
- ELS → EIR
- EIR → CAG
- CAG → TSIR
- TSIR → Runtime
- Runtime → Repository Proof

E. Assurance Contracts
- Invariants
- Validation
- Conformance
- Evidence and provenance
- Compatibility

F. Governance Contracts
- Lifecycle
- Approval
- Definition of Done
- Change control


Shared Contract Engineering Rules
Conceptual classification, not a proposal to create six new runtime subsystems.
Mengapa ini lebih baik?

Karena kontrak dikelompokkan berdasarkan tanggung jawab dan authority, bukan hanya berdasarkan format file atau lokasi penyimpanannya.
Prinsip reorganisasi
1. Preserve existing contract IDs.
2. Preserve existing references and consumers.
3. Preserve frozen contracts.
4. Avoid duplicate definitions.
5. Avoid introducing another contract registry.
6. Avoid creating a universal schema that erases domain-specific semantics.
Saya juga tidak akan memindahkan Sprint 0 governance contracts secara otomatis. Kita harus memastikan apakah mereka merupakan historical governance artifacts atau masih menjadi active operational contracts.
4. Refactoring opportunity: Contract Engineering, bukan Contract Directory Cleanup
Saya melihat lima area yang layak dievaluasi.
Refactoring area	Tujuan	Prioritas
Contract Classification	Menentukan kategori dan authority	P0
Contract Metadata Consistency	Menyamakan metadata minimum	P0
Contract Reference Integrity	Memastikan relasi antar-kontrak valid	P0
Runtime Conformance Mapping	Menghubungkan kontrak dengan implementasi	P1
Lifecycle & Evidence Integration	Menghubungkan status dengan bukti	P1

Inovasi 01 — Contract Traceability Graph
Ini menurut saya merupakan peluang terbesar.

Setiap kontrak seharusnya dapat ditelusuri ke implementasi dan bukti yang berkaitan.

Contoh konseptual:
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


Dengan demikian EOS dapat menjawab:
- Kontrak mana yang mengatur capability tertentu?
- Implementasi mana yang mengonsumsi kontrak tersebut?
- API mana yang mengekspos capability?
- Test mana yang memverifikasi implementasi?
- Apakah evidence masih valid terhadap versi kontrak saat ini?
- Apa dampak perubahan kontrak terhadap developer dan agent?
Ini lebih bernilai daripada sekadar mempercantik struktur folder.

Rekomendasi: gunakan relasi dan ID yang sudah tersedia apabila memungkinkan. Jangan membangun graph engine baru sebelum membuktikan kebutuhan dan reuse terhadap existing Evidence & Provenance Graph.
Inovasi 02 — Contract-to-Runtime Conformance
EOS bisa berkembang menuju satu mekanisme assurance:
Contract Conformance Pipeline
1. Load existing formal contract.
2. Validate contract structure and references.
3. Resolve runtime implementation.
4. Validate schema and behavioral invariants.
5. Execute relevant conformance tests.
6. Record verification evidence.
7. Determine lifecycle eligibility.

Tidak perlu membuat pipeline kedua jika existing test infrastructure dan evidence mechanisms dapat digunakan.
Inovasi 03 — Contract Compatibility Intelligence
Kontrak tidak cukup hanya valid secara sintaksis.

Kita juga perlu mengetahui apakah perubahan kontrak memengaruhi consumers.

Contohnya:
Change	Potential impact
Add optional field	Usually compatible
Remove field	Potentially breaking
Change field type	Potentially breaking
Change enum values	Consumer-dependent
Tighten validation	Potentially breaking
Change authorization requirement	Security and behavior impact

Untuk HTTP API, gunakan OpenAPI compatibility checks. Untuk interaksi consumer-provider yang memang membutuhkan pembuktian perilaku, evaluasi contract testing seperti Pact. Pact membedakan static API specifications dari executable consumer-driven contracts. 

Pact Docs+1

Jangan menambahkan Pact hanya karena EOS mempunyai direktori contracts.

5. Dampak langsung terhadap EOS API Developer Experience
Ini bagian yang paling strategis.

Penemuan workspace/contracts memungkinkan kita mengubah asumsi awal tentang GET discovery.

Sebelumnya:
Capability Registry
       |
       v
GET Discovery Endpoint
       |
       v
Developer


Sekarang, arsitektur yang perlu diuji:
EOS Contract-Aware API Discovery
Existing Formal Contracts

Governance and domain definitions

Existing Capability Registry

Runtime command metadata and lookup

Governed Discovery Projection

Metadata · Schema · Visibility · Authority · Version

GET Discovery

Read-only


POST Execution

Existing authority



EOS API Developer Experience

Scalar · EOS Docs · SDK · Developer Guides


Ada satu pertanyaan yang sekarang menjadi sangat penting:

Apakah GET Discovery harus membaca langsung dari Capability Registry, atau membutuhkan contract-aware projection yang menggabungkan metadata runtime dengan formal contracts?

Saya tidak akan langsung memilih opsi kedua karena dapat menciptakan unnecessary abstraction.

Kita perlu membandingkan:
Model	Kelebihan	Risiko
Registry-only	Minimal, reuse tinggi	Formal contract context mungkin tidak tersedia
Contract-only	Formal governance	Bisa berbeda dari runtime
Combined projection	Lebih lengkap	Risiko duplication dan synchronization

Rekomendasi awal saya adalah Registry-first, contract-aware where evidence exists.

Artinya, registry tetap menjadi sumber metadata runtime, sedangkan formal contracts memberikan informasi governance dan semantics yang dapat dihubungkan secara eksplisit.

Jangan menggabungkan keduanya secara otomatis berdasarkan nama command.
6. Roadmap evolusi yang saya rekomendasikan
Saya akan mengubah prioritas dari Scalar Fit menjadi Contract Architecture Intelligence.
EOS Contract Engineering Evolution
C0 — Contract Reality Audit
GO — Read-only

- Inventory seluruh kontrak.
- Contract classification.
- Authority mapping.
- Lifecycle consistency.
- Reference integrity.
Exit: Verified contract inventory.

C1 — Contract Architecture Mapping
Recommended
- Contract-to-domain mapping.
- Contract-to-runtime mapping.
- Contract-to-test mapping.
- Contract-to-evidence mapping.
- Identify duplication and gaps.
Exit: Traceability matrix.

C2 — Contract Engineering Refactoring
Decision gate
- Logical taxonomy.
- Metadata consistency.
- Reference normalization.
- Lifecycle rules.
Exit: Approved refactoring specification.

C3 — Runtime Conformance
Future
- Runtime contract validation.
- Behavioral conformance.
- Compatibility checks.
- Evidence linkage.
Exit: Independently verified conformance.

C4 — Contract-Aware Developer Experience
Future
- Capability discovery.
- GET metadata projection.
- OpenAPI generation/evaluation.
- Scalar integration.
- Developer adoption.
Exit: Contract-backed API DX.

Ini bukan berarti API DX harus menunggu semua C0–C4 selesai. C0 dan C1 harus mengidentifikasi subset kontrak yang relevan untuk API DX, sehingga pekerjaan dapat berkembang secara vertikal tanpa menunggu reorganisasi seluruh EOS.

7. Acceptance criteria untuk audit berikutnya
Saya ingin audit menghasilkan fakta, bukan hanya klasifikasi berdasarkan nama file.
Area	Acceptance criteria
Inventory	Semua file kontrak teridentifikasi
Metadata	ID, version, status dan owner terpetakan
Schema	Format dan dialect teridentifikasi
Invariants	Dapat ditelusuri ke validation mechanism
References	Internal references tervalidasi
Lifecycle	Status dan promotion rules terverifikasi
Runtime mapping	Implementasi terkait dapat diidentifikasi
Test mapping	Existing verification tests ditemukan
Evidence mapping	Evidence tersedia atau gap dicatat
Duplication	Duplicate definitions diidentifikasi

Setiap hasil harus menggunakan status:
- VERIFIED
- PARTIALLY_VERIFIED
- NOT_VERIFIED
- CONFLICT
- NOT_APPLICABLE
Jangan menyatakan 100% contract maturity hanya berdasarkan keberadaan YAML.

8. Hal yang tidak boleh dilakukan
Saya ingin mempertahankan batas arsitektur EOS:
Potensi tindakan	Keputusan
Membuat Contract Registry baru	REJECT
Membuat Universal Contract Engine baru	REJECT
Mengganti Capability Registry	REJECT
Memindahkan seluruh YAML tanpa dependency audit	REJECT
Membuat API-specific contract authority	REJECT
Reuse existing contract mechanisms	PREFER
Contract traceability mapping	PREFER
Read-only conformance assessment	GO


9. Keputusan strategis akhir
EOS Contract Engineering
STRATEGIC DIRECTION: RECOMMEND
Evolve existing contracts into a unified, traceable, evidence-backed engineering foundation.

Bukan dengan membuat satu kontrak universal, melainkan dengan menghubungkan kontrak yang sudah ada melalui classification, authority, references, conformance, dan provenance.

Architecture invariants
- 100% reuse existing contract infrastructure where suitable.
- Zero duplicate registry.
- Zero duplicate orchestrator.
- Zero new EOS Core primitives.
- Preserve Frozen Core.
- Preserve existing contract IDs and lifecycle.
- No unauthorized H2 activation.

Prioritas tertinggi saya
Saya memilih satu pekerjaan berikutnya:

ECI-01 — EOS Contract Intelligence & Traceability Audit (READ-ONLY).

Deliverables yang saya rekomendasikan:
1. ECI-01_CONTRACT_INVENTORY.md
2. ECI-01_AUTHORITY_MATRIX.md
3. ECI-01_CONTRACT_REFERENCE_GRAPH.md
4. ECI-01_RUNTIME_CONFORMANCE_MATRIX.md
5. ECI-01_REFACTORING_RECOMMENDATION.md
Tidak ada perpindahan file, perubahan schema, perubahan registry, atau implementasi baru.
Satu insight terakhir
Menurut saya, penemuan ini membuka peluang yang lebih besar daripada EOS API Developer Experience.

Jika contract traceability dapat dibangun menggunakan infrastruktur yang sudah tersedia, EOS berpotensi mempunyai satu fondasi yang menghubungkan:

Constitution → Contracts → Capabilities → Runtime → APIs → Tests → Evidence → Developer Adoption.

Itu adalah bentuk engineering continuity yang jauh lebih bernilai daripada sekadar memiliki direktori kontrak formal.

Rekomendasi final: GO — ECI-01 Read-only Audit. HOLD physical reorganization, refactoring, GET implementation, dan H2 activation sampai hasil audit membuktikan kebutuhan dan dependency-nya.

Sumber teknis pendukung:
- OpenAPI Specification 3.2.1
- JSON Schema Specification
- JSON Schema Dialects
- Pact — Contract Testing
- Pact — Provider Verification
Prinsip evolusi: Reorganize the knowledge before reorganizing the files. Verify the authority before changing the architecture.