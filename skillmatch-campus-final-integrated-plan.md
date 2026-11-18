# SkillMatch Campus

> **Final Integrated Project Plan**  
> **Kompetisi:** Hackathon JOINTS 2026, Universitas Gadjah Mada  
> **Case:** Smarter Campus and Learning  
> **Pilar:** Peer-to-Peer Learning and Cross-Discipline Collaboration  
> **Platform:** Responsive Web Application  
> **Problem Focus:** Kesulitan mahasiswa menemukan study partner dan anggota tim lintas disiplin yang sesuai.

---

## 0. Status Dokumen

Dokumen ini adalah sumber acuan utama proyek yang menggabungkan product plan, memori teknis, arsitektur basis data, rencana validasi, implementasi, dan kebutuhan luaran kompetisi.

### Sasaran akhir

Membangun prototipe web fungsional yang mendemonstrasikan alur:

```text
Registrasi/Login
→ Melengkapi profil, skill, availability, dan portofolio
→ Membuat atau menemukan campaign
→ Melamar role tertentu
→ Sistem menghitung compatibility score
→ Creator meninjau dan memutuskan lamaran
→ Tim terbentuk dan memperoleh workspace link
```

### Definition of project complete

- [ ] Alur utama dapat dijalankan tanpa manipulasi database manual.
- [ ] Pengguna dapat membuat profil, campaign, role, dan application.
- [ ] Creator dapat melihat ranking kandidat dan menerima/menolak pelamar.
- [ ] Skor kecocokan mempunyai penjelasan yang transparan.
- [ ] Slot role diperbarui secara konsisten setelah acceptance.
- [ ] Tim dan keanggotaan terbentuk setelah kandidat diterima.
- [ ] Prototipe terpublikasi dan dapat diakses juri.
- [ ] Repository GitHub publik memiliki README dan petunjuk instalasi.
- [ ] Video demonstrasi publik berdurasi maksimal 2 menit.
- [ ] Pitch deck PDF selesai.
- [ ] Proposal maksimal 10 halaman tersedia bila diperlukan.

---

## 1. Ringkasan Eksekutif

**SkillMatch Campus** adalah platform talent matchmaking untuk membantu mahasiswa mencari study partner dan anggota tim proyek, kompetisi, riset mini, atau organisasi. Mahasiswa menampilkan skill, tingkat kemahiran, minat, availability, preferensi kolaborasi, domisili umum, serta bukti portofolio. Creator dapat membuat campaign open recruitment, menentukan role, kuota, skill wajib dan opsional, lalu menyeleksi pelamar berdasarkan compatibility score dan portofolio.

Platform menjawab masalah pencarian partner yang saat ini tersebar di WhatsApp, LINE, Discord, Instagram Story, dan grup angkatan. Proses tersebut bergantung pada jaringan pribadi, tidak menyediakan struktur screening yang konsisten, dan menyulitkan kolaborasi lintas disiplin.

### One-liner

> **Temukan partner belajar dan anggota tim kampus yang tepat berdasarkan skill, tujuan, jadwal, portofolio, dan komitmen, tanpa bergantung pada broadcast chat yang tidak terstruktur.**

### Positioning

> **LinkedIn-style collaboration marketplace for campus projects and peer learning, bukan job portal dan bukan sekadar direktori profil.**

### Elevator pitch

Mahasiswa sering membutuhkan partner untuk belajar, lomba, dan proyek, tetapi pencarian masih bergantung pada lingkaran pertemanan. Kondisi ini menciptakan echo chamber satu program studi, tim yang tidak seimbang, risiko free-rider, dan hilangnya kesempatan bagi mahasiswa dengan kemampuan relevan tetapi jaringan terbatas. SkillMatch Campus menyediakan profil berbasis bukti, campaign terstruktur, role-specific application, compatibility score yang transparan, dan pembentukan workspace tim dalam satu alur.

---

## 2. Latar Belakang dan Problem-Solution Fit

### 2.1 Konteks

Project-Based Learning, kompetisi mahasiswa, dan peer-to-peer learning membantu mahasiswa mengembangkan hard skill, komunikasi, kepemimpinan, dan pengalaman lintas disiplin. Namun, manfaat tersebut baru dapat terjadi bila mahasiswa berhasil menemukan partner yang relevan dan membentuk tim yang seimbang.

### 2.2 Masalah utama

> Mahasiswa kesulitan menemukan study partner atau anggota tim yang memiliki kompetensi, tujuan, jadwal, dan komitmen yang sesuai karena informasi kandidat tersebar, tidak terstruktur, dan terbatas pada lingkaran pertemanan.

### 2.3 Gejala masalah

- Open recruitment tersebar di banyak grup dan cepat tertimbun pesan lain.
- Informasi role, target, kuota, deadline, beban kerja, dan jadwal sering tidak lengkap.
- Mahasiswa cenderung merekrut teman satu prodi atau lingkaran terdekat.
- Mahasiswa baru atau yang memiliki jaringan terbatas lebih sulit menemukan kesempatan.
- Creator melakukan screening melalui chat pribadi secara manual.
- Kandidat tidak selalu mengetahui status posisi dan lamaran.
- Tim dapat tidak seimbang karena seleksi hanya berdasar kedekatan.
- Skill teknis yang cocok belum menjamin jadwal dan komitmen yang cocok.
- Risiko free-rider dan proyek berhenti meningkat ketika ekspektasi tidak disepakati sejak awal.

### 2.4 Dampak

- Waktu pencarian partner meningkat.
- Opportunity lintas disiplin tidak terdistribusi secara merata.
- Tim kehilangan role penting seperti UI/UX, backend, data, atau pitching.
- Mahasiswa dengan portofolio baik dapat terlewat karena tidak dikenal creator.
- Proyek, kelompok belajar, atau kompetisi berisiko gagal sebelum mencapai outcome.

### 2.5 Jobs to Be Done

> Ketika saya ingin belajar bersama atau membentuk tim, saya ingin menemukan mahasiswa yang tepat berdasarkan kebutuhan, bukti kemampuan, dan ketersediaan, sehingga saya dapat membentuk tim yang kompeten tanpa melakukan broadcast dan screening manual satu per satu.

### 2.6 How Might We

> **How might we help students discover and recruit compatible study partners or teammates based on skills, portfolios, goals, schedules, and commitment, so they can form effective cross-disciplinary teams faster and more inclusively?**

---

## 3. Target Pengguna

### 3.1 Team Creator

Mahasiswa yang membangun tim kompetisi, proyek, tugas, riset, atau kelompok belajar dan membutuhkan role tertentu.

**Pain:** jangkauan terbatas, screening manual, dan sulit membandingkan kandidat.  
**Goal:** memperoleh shortlist kandidat relevan dan memenuhi formasi sebelum deadline.

### 3.2 Opportunity Seeker

Mahasiswa yang mempunyai skill atau portofolio, tetapi belum mempunyai tim dan tidak selalu mengetahui campaign yang tersedia.

**Pain:** opportunity tersebar dan sangat bergantung pada koneksi.  
**Goal:** menemukan campaign relevan dan menunjukkan kompetensi secara objektif.

### 3.3 Study Partner Seeker

Mahasiswa yang mencari partner untuk topik atau mata kuliah tertentu secara periodik.

**Pain:** sulit menyamakan tingkat kemampuan, target, jadwal, dan metode belajar.  
**Goal:** bergabung dengan study group yang compatible dan konsisten.

### 3.4 Early adopters

1. Peserta hackathon, GEMASTIK, PKM, business case, dan kompetisi teknologi.
2. Mahasiswa yang membuat proyek portofolio.
3. Kelompok belajar mata kuliah dengan jadwal rutin.
4. Himpunan mahasiswa, UKM, dan komunitas teknologi yang merekrut volunteer.

### Fokus demo

Prioritaskan **team formation untuk kompetisi/proyek**. Use case ini memperlihatkan role, skill, portofolio, kuota, dan seleksi secara lebih konkret. Study group tetap menjadi kategori campaign agar solusi tetap sesuai tema pembelajaran.

---

## 4. Value Proposition dan Diferensiasi

| Pengguna | Pain | Solusi | Benefit yang diuji |
|---|---|---|---|
| Creator | Broadcast dan screening manual | Campaign terstruktur dan ranked applicants | Waktu review dan time-to-team |
| Applicant | Opportunity tersebar | Discovery, filter, dan application tracker | Campaign relevan yang ditemukan |
| Study seeker | Jadwal dan target tidak selaras | Matching topik, level, jadwal, dan tujuan | Task completion dan perceived fit |
| Mahasiswa lintas prodi | Echo chamber jaringan | Discovery lintas disiplin berbasis kompetensi | Keragaman bidang dalam tim |

### Pembeda dari LinkedIn atau job portal

- Fokus pada kolaborasi kampus, bukan pekerjaan penuh waktu.
- Satu campaign memiliki beberapa role dengan kuota berbeda.
- Matching memasukkan availability dan commitment.
- Portofolio menjadi evidence, bukan sekadar self-claim.
- Outcome akhirnya adalah tim dan workspace kolaborasi.
- Identitas dapat diverifikasi melalui email kampus.

---

## 5. Asumsi dan Validasi

| ID | Asumsi | Risiko | Validasi |
|---|---|---|---|
| A1 | Mahasiswa mengalami kesulitan mencari partner | Produk tidak urgent | Survei 50–100 responden dan 5–8 wawancara |
| A2 | Skill dan portofolio memengaruhi seleksi | Profil tidak memberi nilai | Ranking faktor dan wawancara creator |
| A3 | Jadwal dan komitmen memengaruhi keberhasilan | Matching hanya cocok secara teknis | Tanyakan penyebab kegagalan tim |
| A4 | Pengguna bersedia melengkapi profil | Supply kandidat rendah | Onboarding test kepada 10 pengguna |
| A5 | Pengguna bersedia apply melalui platform | Alur kembali ke chat manual | Usability test dan completion rate |
| A6 | Creator membutuhkan shortlist | Score tidak digunakan | Prototype test kepada creator |
| A7 | Email kampus dan evidence meningkatkan trust | Profil palsu dan spam | Preferensi trust dalam survei |

### Threshold keputusan internal

- ≥60% responden pernah mencari partner dalam 12 bulan terakhir.
- ≥40% menilai proses sulit atau sangat sulit.
- ≥50% menyebut skill, jadwal, atau komitmen sebagai hambatan.
- Median waktu pencarian lebih dari 1 hari.
- ≥60% tertarik mencoba solusi.

Threshold tersebut adalah kriteria internal, bukan klaim populasi.

---

## 6. Product Scope

### 6.1 Core loop

```text
Build profile → Publish/find campaign → Apply to role
→ Calculate match → Review applicant → Accept/reject
→ Form team → Open collaboration workspace
```

### 6.2 Must-have MVP

#### Authentication

- Registrasi/login melalui email kampus.
- Password disimpan sebagai hash.
- Akun demo tersedia sebagai fallback presentasi.

#### Profile and Skill Inventory

- Nama, email, prodi, angkatan, domisili umum.
- Bio dan interest category.
- Skill serta proficiency: Beginner, Intermediate, Advanced.
- Availability per hari dan rentang waktu.
- Preferensi online, offline, atau hybrid.
- Tujuan: study, competition, project, research, organization.
- Status open to collaborate.

#### Portfolio

- Judul, deskripsi, URL proyek, dan tanggal.
- Contoh sumber: GitHub, Behance, Figma, atau Google Drive.
- Evidence bersifat optional, tetapi meningkatkan profile completeness.

#### Campaign

- Judul, tipe, deskripsi, target/output.
- Registration deadline dan collaboration duration.
- Mode, lokasi umum, commitment hours per week.
- Status: Draft, Open, Closed, In Progress, Completed.

#### Campaign roles

- Role name dan slots needed.
- Requirements.
- Skill wajib/opsional dan minimum proficiency.
- Screening question.

#### Discovery

- Search dan filter berdasarkan keyword, type, skill, mode, deadline, dan status.
- Recommended campaigns.
- Slot tersisa dan status pendaftaran.

#### Application

- Apply ke role tertentu.
- Cover letter/motivation maksimal 300–500 karakter.
- Jawaban screening.
- Status: Pending, Reviewed, Accepted, Rejected, Withdrawn.
- Application tracker.

#### Creator dashboard

- Applicant list per role.
- Sorting berdasarkan match score.
- Ringkasan evidence dan alasan score.
- Accept/reject.
- Kuota diperbarui secara atomik.

#### Team workspace

- Team dibuat saat kandidat diterima.
- Team member dan role tercatat.
- Tautan WhatsApp/Discord/Microsoft Teams.
- Repository GitHub atau task board link.
- First meeting time.

### 6.3 Should-have

- In-app notification.
- Save campaign.
- Profile completeness indicator.
- Expiry dan creator response indicator.
- Event analytics.

### 6.4 Could-have

- Peer endorsement setelah kolaborasi selesai.
- Calendar integration.
- Gemini semantic portfolio summary.
- Recurring study group.

### 6.5 Won't-have during hackathon

- Chat real-time penuh.
- Video call.
- Native mobile application.
- Machine-learning recommendation model.
- Pembayaran.
- Public star rating.
- Institutional admin dashboard penuh.

---

## 7. Matching System

### 7.1 Prinsip

Gunakan **rule-based weighted matching** sebagai sistem utama karena dapat diuji, dijelaskan, dan tidak memerlukan training dataset.

### 7.2 Formula

```text
Match Score =
  35% Skill Match
+ 20% Minimum Proficiency Fit
+ 20% Schedule Overlap
+ 10% Goal Compatibility
+ 10% Work/Study Mode Fit
+  5% Profile and Portfolio Completeness
```

### 7.3 Aturan per komponen

```text
Required Skill Match = matched required skills / total required skills
Optional Skill Match = matched optional skills / total optional skills
Skill Match = 80% required + 20% optional

Proficiency Fit:
Candidate level >= minimum level = 1
Candidate one level below = 0.5
Candidate more than one level below = 0

Schedule Overlap = compatible time slots / required meeting slots
Goal Compatibility = exact 1, adjacent 0.5, unrelated 0
Mode Fit = exact 1, hybrid-compatible 0.5, incompatible 0
Completeness = completed weighted fields / total weighted fields
```

### 7.4 Hard constraints

Application tidak direkomendasikan bila:

- campaign sudah tutup;
- role penuh;
- applicant adalah creator campaign;
- applicant sudah melamar role yang sama;
- required skill policy ditetapkan strict dan tidak terpenuhi.

### 7.5 Output penjelasan

```text
87% compatible
✓ 3 dari 3 skill wajib terpenuhi
✓ Proficiency Figma memenuhi minimum Advanced
✓ Tersedia Sabtu 09.00–12.00
✓ Tujuan sama: Competition
△ Mode pilihan berbeda, tetapi keduanya menerima hybrid
```

### 7.6 Optional semantic enhancement

Gemini API dapat digunakan hanya sebagai enhancement untuk membandingkan narasi portofolio dengan requirements dan menghasilkan ringkasan dua kalimat. Semantic score tidak boleh menjadi satu-satunya penentu dan harus dipisahkan dari rule score agar dapat diaudit.

### 7.7 Fairness guardrails

- Jangan memakai agama, gender, suku, kondisi ekonomi, atau atribut sensitif.
- Jangan melakukan auto-reject hanya berdasarkan score.
- Creator tetap mengendalikan keputusan akhir.
- Tampilkan alasan score kepada pengguna.
- Ranking berdasarkan relevance, bukan popularitas atau jumlah koneksi.

---

## 8. User Journey

### 8.1 Creator journey

1. Login melalui email kampus.
2. Melengkapi profil minimum.
3. Membuat campaign “Tim Hackathon Smart Campus”.
4. Membuka role UI/UX Designer dan Backend Developer.
5. Menentukan skill, level, kuota, deadline, dan commitment.
6. Mempublikasikan campaign.
7. Menerima application.
8. Membuka ranked applicant dashboard.
9. Memeriksa match explanation dan portfolio.
10. Accept atau reject.
11. Sistem memperbarui kuota dan membuat team membership.

### 8.2 Applicant journey

1. Login dan mengisi skill, availability, serta portfolio.
2. Membuka recommended campaign.
3. Memeriksa role dan compatibility score.
4. Mengirim cover letter.
5. Memantau status Pending → Reviewed → Accepted/Rejected.
6. Setelah accepted, memperoleh akses team workspace.

### 8.3 Study group journey

1. Creator membuat campaign “Belajar Struktur Data 4 Minggu”.
2. Menentukan level, target, jadwal, dan mode.
3. Pengguna dengan jadwal kompatibel melihat rekomendasi.
4. Pengguna apply dan diterima.
5. Workspace menampilkan anggota dan pertemuan pertama.

### Happy path demo

```text
Login sebagai applicant
→ Buka profil dan portfolio
→ Temukan campaign
→ Lihat compatibility explanation
→ Apply
→ Ganti akun creator
→ Review kandidat
→ Accept
→ Tampilkan team formed dan workspace
```

---

## 9. Information Architecture

1. Landing page
2. Login/Register
3. Profile onboarding
4. Profile detail and portfolio
5. Discover campaigns
6. Campaign detail
7. Create/edit campaign
8. My applications
9. My campaigns
10. Applicant review dashboard
11. Team workspace
12. Notification center

### UI states wajib

- Loading
- Empty
- Validation error
- Authorization error
- Network error
- Success confirmation
- Campaign closed
- Role filled

---

## 10. Arsitektur Teknis

### 10.1 Stack utama yang dipilih

Untuk mempertahankan kecocokan dengan desain basis data dan memanfaatkan kemampuan framework backend penuh:

| Layer | Teknologi |
|---|---|
| Backend | Laravel RESTful API |
| Frontend | React + Vite + Tailwind CSS, atau Blade + Tailwind bila waktu sempit |
| Database | PostgreSQL |
| Authentication | Laravel Sanctum |
| ORM | Laravel Eloquent |
| API documentation | OpenAPI/Swagger atau Postman Collection |
| Deployment | Railway/Render untuk API dan PostgreSQL; Vercel untuk React bila dipisah |
| Repository | GitHub |
| Design | Figma |
| Analytics | PostHog atau event log internal |

### 10.2 Opsi percepatan

Jika tim lebih kuat di JavaScript dan belum memulai Laravel, gunakan Next.js + TypeScript + Tailwind + Supabase PostgreSQL. Jangan mengganti stack di tengah implementasi setelah schema dan authentication stabil.

### 10.3 High-level architecture

```text
Responsive Web Client
        │ HTTPS / JSON
        ▼
Laravel REST API
 ├─ Authentication and authorization
 ├─ Profile and portfolio service
 ├─ Campaign and application service
 ├─ Match scoring service
 └─ Team formation transaction
        │
        ▼
PostgreSQL
```

---

## 11. Database Design

### 11.1 Normalization target

Skema menggunakan PostgreSQL dan dirancang hingga **Third Normal Form (3NF)**:

- 1NF: skill jamak dipisahkan ke `user_skills`.
- 2NF: `proficiency_level` bergantung pada composite key user dan skill.
- 3NF: data campaign, role, skill requirement, dan application dipisahkan berdasarkan entitasnya.

### 11.2 ENUM

```sql
CREATE TYPE proficiency_level_enum AS ENUM
  ('Beginner', 'Intermediate', 'Advanced');

CREATE TYPE campaign_type_enum AS ENUM
  ('Study Group', 'Competition', 'Project', 'Research', 'Organization');

CREATE TYPE campaign_status_enum AS ENUM
  ('Draft', 'Open', 'Closed', 'In Progress', 'Completed');

CREATE TYPE application_status_enum AS ENUM
  ('Pending', 'Reviewed', 'Accepted', 'Rejected', 'Withdrawn');

CREATE TYPE collaboration_mode_enum AS ENUM
  ('Online', 'Offline', 'Hybrid');
```

> Untuk migrasi produk jangka panjang, lookup tables lebih fleksibel daripada PostgreSQL ENUM. Untuk hackathon, ENUM cukup aman jika kategori sudah dibekukan.

### 11.3 Entity dictionary

| Entity | Fungsi | Constraint kunci |
|---|---|---|
| `users` | Kredensial dan profil dasar | email unique |
| `skills` | Master katalog skill | skill name unique |
| `user_skills` | Skill dan proficiency user | composite PK |
| `portfolios` | Evidence proyek | FK user |
| `availability` | Slot waktu user | FK user |
| `campaigns` | Inisiatif kolaborasi | FK creator |
| `campaign_roles` | Posisi dan kuota | FK campaign |
| `campaign_role_skills` | Skill wajib/opsional per role | composite uniqueness |
| `applications` | Lamaran user | unique role + applicant |
| `teams` | Workspace pasca-seleksi | one team per campaign |
| `team_members` | Anggota dan role | unique team + user |
| `notifications` | Status dan event pengguna | FK user |

### 11.4 DDL final

```sql
CREATE TABLE users (
    user_id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    study_program VARCHAR(100),
    cohort_year SMALLINT,
    domicile VARCHAR(100),
    bio TEXT,
    interest_category VARCHAR(100),
    preferred_mode collaboration_mode_enum,
    open_to_collaborate BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE skills (
    skill_id BIGSERIAL PRIMARY KEY,
    skill_name VARCHAR(80) UNIQUE NOT NULL,
    category VARCHAR(80)
);

CREATE TABLE user_skills (
    user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills(skill_id) ON DELETE CASCADE,
    proficiency_level proficiency_level_enum NOT NULL,
    PRIMARY KEY (user_id, skill_id)
);

CREATE TABLE portfolios (
    portfolio_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    project_url VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE availability (
    availability_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    CHECK (start_time < end_time)
);

CREATE TABLE campaigns (
    campaign_id BIGSERIAL PRIMARY KEY,
    creator_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    type campaign_type_enum NOT NULL,
    description TEXT NOT NULL,
    expected_output TEXT,
    registration_deadline TIMESTAMPTZ NOT NULL,
    collaboration_start DATE,
    collaboration_end DATE,
    mode collaboration_mode_enum NOT NULL,
    location VARCHAR(150),
    commitment_hours_per_week NUMERIC(4,1),
    status campaign_status_enum NOT NULL DEFAULT 'Draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (commitment_hours_per_week IS NULL OR commitment_hours_per_week > 0),
    CHECK (collaboration_end IS NULL OR collaboration_start IS NULL OR collaboration_end >= collaboration_start)
);

CREATE TABLE campaign_roles (
    role_id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT NOT NULL REFERENCES campaigns(campaign_id) ON DELETE CASCADE,
    role_name VARCHAR(100) NOT NULL,
    slots_needed SMALLINT NOT NULL DEFAULT 1 CHECK (slots_needed > 0),
    requirements TEXT,
    screening_question TEXT,
    UNIQUE (campaign_id, role_name)
);

CREATE TABLE campaign_role_skills (
    role_id BIGINT NOT NULL REFERENCES campaign_roles(role_id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills(skill_id) ON DELETE CASCADE,
    minimum_proficiency proficiency_level_enum NOT NULL,
    is_required BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (role_id, skill_id)
);

CREATE TABLE applications (
    application_id BIGSERIAL PRIMARY KEY,
    role_id BIGINT NOT NULL REFERENCES campaign_roles(role_id) ON DELETE CASCADE,
    applicant_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    cover_letter VARCHAR(500),
    screening_answer TEXT,
    match_score NUMERIC(5,2) CHECK (match_score BETWEEN 0 AND 100),
    match_explanation JSONB,
    application_status application_status_enum NOT NULL DEFAULT 'Pending',
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (role_id, applicant_id)
);

CREATE TABLE teams (
    team_id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT UNIQUE NOT NULL REFERENCES campaigns(campaign_id) ON DELETE CASCADE,
    team_name VARCHAR(150) NOT NULL,
    communication_url VARCHAR(500),
    repository_url VARCHAR(500),
    task_board_url VARCHAR(500),
    first_meeting_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE team_members (
    team_id BIGINT NOT NULL REFERENCES teams(team_id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    role_id BIGINT REFERENCES campaign_roles(role_id) ON DELETE SET NULL,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (team_id, user_id)
);

CREATE TABLE notifications (
    notification_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    related_entity_type VARCHAR(50),
    related_entity_id BIGINT,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 11.5 Indexes

```sql
CREATE INDEX idx_campaigns_discovery
ON campaigns (status, type, registration_deadline);

CREATE INDEX idx_campaigns_creator
ON campaigns (creator_id);

CREATE INDEX idx_applications_role_status_score
ON applications (role_id, application_status, match_score DESC);

CREATE INDEX idx_applications_applicant
ON applications (applicant_id, applied_at DESC);

CREATE INDEX idx_user_skills_skill
ON user_skills (skill_id, proficiency_level);

CREATE INDEX idx_role_skills_skill
ON campaign_role_skills (skill_id, is_required);
```

Jangan memprioritaskan indeks pada `domicile` sebelum query nyata membutuhkan filter lokasi. Index discovery, applicant dashboard, dan skill matching lebih relevan untuk core flow.

### 11.6 Integrity rules

- `UNIQUE(role_id, applicant_id)` mencegah duplicate application.
- `ON DELETE CASCADE` mencegah orphan record pada data turunan.
- Acceptance dilakukan dalam transaction untuk mencegah overbooking slot.
- Creator tidak boleh apply ke campaign sendiri.
- Application hanya valid untuk campaign berstatus Open dan belum melewati deadline.
- Password tidak boleh disimpan dalam plain text.

### 11.7 Acceptance transaction

```text
BEGIN
1. Lock target campaign role dan application.
2. Hitung accepted applicants untuk role tersebut.
3. Pastikan accepted count < slots_needed.
4. Ubah application menjadi Accepted.
5. Buat team jika belum ada.
6. Tambahkan applicant ke team_members.
7. Buat notification.
8. Jika seluruh role penuh, ubah campaign menjadi In Progress.
COMMIT
```

---

## 12. REST API Contract

### Authentication

```text
POST /api/register
POST /api/login
POST /api/logout
GET  /api/me
```

### Profile

```text
GET    /api/users/{id}
PATCH  /api/me/profile
POST   /api/me/skills
DELETE /api/me/skills/{skillId}
POST   /api/me/portfolios
PATCH  /api/me/availability
```

### Campaign

```text
GET    /api/campaigns
POST   /api/campaigns
GET    /api/campaigns/{id}
PATCH  /api/campaigns/{id}
POST   /api/campaigns/{id}/publish
POST   /api/campaigns/{id}/roles
```

### Application and review

```text
POST  /api/roles/{roleId}/applications
GET   /api/me/applications
GET   /api/campaigns/{id}/applications
PATCH /api/applications/{id}/review
PATCH /api/applications/{id}/accept
PATCH /api/applications/{id}/reject
PATCH /api/applications/{id}/withdraw
```

### Team

```text
GET   /api/campaigns/{id}/team
PATCH /api/teams/{id}/workspace
```

### Authorization

- Hanya creator yang boleh mengedit campaign dan meninjau applicant.
- Hanya applicant bersangkutan yang boleh menarik application.
- Hanya team member yang boleh melihat private workspace links.
- Public profile tidak menampilkan email, detail jadwal, atau private links tanpa consent.

---

## 13. Riset dan Pengukuran

### 13.1 Survei

Target 50–100 responden lintas prodi dan angkatan.

Pertanyaan inti:

1. Apakah dalam 12 bulan terakhir Anda mencari partner belajar/proyek/lomba?
2. Kanal apa yang digunakan?
3. Berapa lama sampai menemukan kandidat sesuai?
4. Apakah pernah gagal membentuk tim?
5. Apa hambatan utama?
6. Urutkan skill, jadwal, komitmen, pengalaman, komunikasi, prodi, dan kedekatan.
7. Apa penyebab masalah setelah tim terbentuk?
8. Apakah bersedia menampilkan skill, availability umum, dan portfolio?
9. Apakah email kampus meningkatkan kepercayaan?
10. Apakah bersedia apply melalui platform?

### 13.2 Wawancara

Lakukan 5–8 wawancara selama 15–20 menit:

- 2 creator tim lomba/proyek;
- 2 pencari kelompok belajar;
- 1 mahasiswa baru;
- 1 pengurus organisasi;
- 1 mentor/dosen bila tersedia.

### 13.3 Usability test

Uji lima tugas:

1. Menemukan campaign backend.
2. Memahami compatibility score.
3. Apply ke role.
4. Membuat campaign.
5. Menerima applicant.

Ukur task completion, time on task, error, misclick, dan Single Ease Question 1–7.

### 13.4 Controlled comparison

Bandingkan:

- A: mencari kandidat pada mock chat group.
- B: mencari kandidat melalui SkillMatch Campus.

Gunakan skenario identik: “Cari UI/UX Designer yang menguasai Figma, tersedia Sabtu, dan tertarik hackathon.”

```text
Time saved = (median manual - median platform) / median manual × 100%
```

Jangan mengisi angka sebelum eksperimen dilaksanakan.

---

## 14. Success Metrics

### North Star Metric

```text
Successful Team Formation Rate =
campaign yang memenuhi kebutuhan minimum sebelum deadline
/ campaign yang dipublikasikan × 100%
```

| Metric | Target pilot awal |
|---|---:|
| Profile completion | ≥80% |
| Time to first relevant campaign | <3 menit |
| Application completion | ≥70% |
| Creator review time per candidate | <2 menit |
| Happy-path task completion | ≥80% |
| Match usefulness | ≥4/5 |
| Team-formation time | Lebih cepat dari baseline survei |

Jangan menggunakan peningkatan nilai akademik sebagai klaim utama karena outcome tersebut tidak dapat diatribusikan langsung dalam waktu hackathon.

### Analytics events

```text
profile_completed
campaign_viewed
campaign_filter_used
application_started
application_submitted
application_reviewed
application_accepted
team_formed
workspace_opened
```

---

## 15. Abstract Template

> Mahasiswa sering mencari partner untuk belajar, kompetisi, dan proyek melalui grup komunikasi yang tidak terstruktur. Berdasarkan survei eksploratif terhadap **[N mahasiswa target]**, **[X%]** responden mengalami **[hambatan utama]**, dengan median waktu pencarian **[Y]**. Kami mengembangkan **SkillMatch Campus**, platform talent matchmaking kampus yang menghubungkan mahasiswa berdasarkan skill, proficiency, portofolio, tujuan, availability, dan preferensi kolaborasi. Pengguna dapat membuat campaign open recruitment, menentukan role dan skill requirement, melamar, serta menyeleksi kandidat melalui compatibility score yang transparan. Prototype diuji kepada **[N pengguna]** melalui skenario pencarian dan pembentukan tim. Hasil awal menunjukkan **[task completion/time saved/usability result]**. Solusi ini ditujukan untuk mengurangi friksi pencarian partner dan memperluas kolaborasi lintas disiplin di lingkungan kampus.

### Aturan klaim

- Gunakan “mahasiswa PENS” bila sampel hanya berasal dari PENS.
- Sebut survei “exploratory” bila sampel kecil atau convenience sampling.
- Bedakan data survei, usability testing, dan literatur.
- Jangan membuat angka dummy menjadi hasil penelitian.
- Jangan mengklaim causal impact tanpa eksperimen yang sesuai.

---

## 16. Privacy, Security, and Trust

### Risiko

- Skill palsu atau dilebih-lebihkan.
- Spam application.
- Creator tidak merespons.
- Diskriminasi saat seleksi.
- Kebocoran detail jadwal dan link private.
- Malicious URLs.
- Race condition saat acceptance.
- Password atau token tidak terlindungi.

### Mitigasi MVP

- Verifikasi domain email kampus.
- Hash password menggunakan Argon2id atau bcrypt melalui Laravel.
- Laravel validation dan authorization policy.
- Availability ditampilkan sebagai slot umum.
- URL validation dan warning external link.
- Rate limiting pada login dan apply.
- Duplicate application dicegah pada database.
- Acceptance memakai transaction dan row lock.
- Private workspace hanya untuk accepted team members.
- Report dan block.
- Audit event untuk accept/reject.
- Jangan menampilkan public star rating pada MVP.

### Skill verification levels

1. Self-declared.
2. Evidence-linked melalui portfolio.
3. Peer endorsement setelah proyek selesai.
4. Institution verification pada pengembangan lanjut.

Hackathon cukup menggunakan level 1 dan 2.

---

## 17. Seed Data untuk Demo

### Users

Gunakan data dummy/fiktif dan jangan memakai password asli. Siapkan minimal:

- Backend/Laravel developer.
- UI/UX designer dengan Figma portfolio.
- Product/pitching specialist.
- Flutter developer.
- PostgreSQL/database engineer.
- Cybersecurity/API security enthusiast.
- Machine-learning engineer.
- Next.js frontend developer.
- DevOps/CI-CD engineer.

### Skills

- Laravel
- Flutter
- Figma
- PostgreSQL
- Next.js
- Pitching and Business Model Canvas
- Python Machine Learning
- Docker and CI/CD
- Penetration Testing and Network Security

### Campaign examples

1. **Inovasi Aplikasi Edukasi GEMASTIK**
   - UI/UX Designer
   - Pitcher and Presentation Strategist
   - Backend Developer

2. **Inkubasi Startup Logistik Kampus**
   - Mobile Engineer
   - Backend and Database Engineer

3. **Study Group Struktur Data**
   - Peer Learner
   - Peer Mentor

### Minimum seed volume

- 10–15 users.
- 12–20 skills.
- 8–12 campaigns.
- 2–4 roles per campaign.
- 15–25 applications dengan variasi status.

---

## 18. Acceptance Criteria

### Create campaign

```gherkin
Given pengguna sudah login dan profil minimum lengkap
When pengguna mengisi field wajib dan minimal satu role
Then campaign dapat disimpan sebagai Draft
And campaign muncul di discovery setelah dipublikasikan
```

### Apply

```gherkin
Given campaign Open, belum deadline, dan role belum penuh
When pengguna mengirim application
Then status menjadi Pending
And match score serta explanation tersimpan
And duplicate application ke role yang sama ditolak
```

### Review

```gherkin
Given creator membuka application pada campaign miliknya
When creator menandai application sebagai Reviewed
Then status berubah menjadi Reviewed
And applicant menerima notification
```

### Accept

```gherkin
Given slot role masih tersedia
When creator menerima applicant
Then status menjadi Accepted
And applicant masuk ke team_members
And accepted count tidak melebihi slots_needed
And applicant memperoleh akses workspace
```

### Match explanation

```gherkin
Given profile dan role mempunyai skill serta preference data
When score dihitung
Then score berada pada 0 sampai 100
And minimal dua alasan dapat ditampilkan
```

---

## 19. Implementation Roadmap, 48 Hours

### Hour 0–4: Scope and design

- Freeze problem statement dan core journey.
- Tentukan Laravel + React atau Laravel Blade.
- Susun ERD dan API contract.
- Buat wireframe dan repository.
- Sebarkan survei.

### Hour 4–12: Foundation

- Laravel app, PostgreSQL, migrations, seeders.
- Authentication dan authorization.
- Frontend shell dan design tokens.
- CI lint/test sederhana.

### Hour 12–24: Applicant core flow

- Profile, skills, portfolio, availability.
- Campaign discovery/detail.
- Create campaign dan roles.
- Apply dan application tracker.

### Hour 24–34: Creator and matching

- Match score service.
- Applicant review dashboard.
- Accept/reject transaction.
- Team and team member creation.
- Workspace link.

### Hour 34–40: Validation and hardening

- Usability test ke 5 pengguna.
- Fix blocker dan authorization issue.
- Tambahkan error/empty/loading states.
- Analisis survei awal.

### Hour 40–46: Deliverables

- Pitch deck.
- Video maksimal 2 menit.
- README dan Postman/Swagger docs.
- Backup recording dan screenshots.

### Hour 46–48: Freeze

- Jangan menambah fitur.
- Smoke test production.
- Verifikasi akun demo dan seed data.
- Rehearsal pitch serta Q&A.

---

## 20. Pembagian Tim

| Role | Tanggung jawab |
|---|---|
| Product/Research | Survei, interview, requirement, metrics, pitch |
| UI/UX | Flow, wireframe, design system, usability testing |
| Frontend | Responsive UI, state, form, API integration |
| Backend/Database | Laravel API, PostgreSQL, matching, transaction, deployment |

Tetapkan juga:

- **Demo owner:** memastikan demo end-to-end siap.
- **Scope gatekeeper:** menolak fitur di luar Must-have.
- **Release owner:** memegang deployment dan rollback.

---

## 21. Test Plan

### Unit tests

- Skill score calculation.
- Proficiency mapping.
- Schedule overlap.
- Match score boundary 0–100.
- Campaign deadline validation.

### Feature/API tests

- User cannot apply twice.
- Creator cannot apply to own campaign.
- Non-creator cannot review applications.
- Closed campaign rejects application.
- Accept creates team member.
- Full role rejects additional acceptance.

### Database tests

- Foreign-key behavior.
- Cascade deletion.
- Unique constraint.
- Acceptance race-condition test.

### Demo smoke test

- Register/login.
- Browse.
- Apply.
- Review.
- Accept.
- Team workspace.

---

## 22. Demo Script

### Pitch demo 3–4 menit

**0:00–0:30: Problem**  
Mahasiswa mencari anggota tim melalui broadcast yang tidak terstruktur dan terbatas pada jaringan pribadi.

**0:30–0:50: Evidence**  
Tampilkan hasil survei yang nyata: prevalensi, waktu pencarian, dan tiga hambatan utama.

**0:50–1:20: Profile and discovery**  
Masuk sebagai applicant, perlihatkan skill dan portfolio, lalu buka recommended campaign.

**1:20–1:50: Transparent matching and apply**  
Jelaskan compatibility score, pilih role, dan submit application.

**1:50–2:40: Creator dashboard**  
Ganti akun creator, bandingkan kandidat, lihat evidence, lalu accept.

**2:40–3:10: Outcome**  
Tampilkan team member, role, workspace, dan meeting pertama.

**3:10–3:40: Feasibility and impact**  
Tampilkan Laravel/PostgreSQL architecture, metric, security guardrail, dan pilot plan.

### Video maksimal 2 menit

```text
0:00–0:15 Problem
0:15–0:30 Solution
0:30–1:25 Product flow
1:25–1:45 Technology and measurable benefit
1:45–2:00 Closing and CTA
```

### Backup

- Dua akun demo siap login.
- Seed data yang deterministik.
- Screen recording lokal.
- Screenshot setiap tahap.
- Hindari API eksternal sebagai dependency wajib demo.

---

## 23. Pitch Deck Structure

1. Title and one-liner.
2. Problem and current journey.
3. Primary evidence.
4. Target users.
5. Solution and value proposition.
6. Product demo.
7. Matchmaking logic and trust.
8. Technical architecture and database.
9. Measured result.
10. Pilot and roadmap.
11. Closing: **From scattered chats to compatible teams.**

---

## 24. Competition Deliverables

- [ ] Functional responsive web prototype.
- [ ] Public GitHub repository.
- [ ] README with setup, architecture, ERD, API, and demo accounts.
- [ ] Public YouTube demo, maximum 2 minutes.
- [ ] Pitch deck PDF.
- [ ] Proposal PDF, maximum 10 pages, if submitted.
- [ ] Survey summary and usability result.
- [ ] Backup demo video.

### Suggested repository structure

```text
skillmatch-campus/
├── backend/
├── frontend/
├── docs/
│   ├── erd.png
│   ├── api.md
│   ├── research-summary.md
│   └── pitch-assets/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── README.md
└── LICENSE
```

---

## 25. Risks and Trade-offs

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Cold start | Sedikit campaign/kandidat | Pilot komunitas lomba dan prodi tertentu |
| Skill self-claim | Match menyesatkan | Portfolio evidence dan transparent score |
| Over-focus pada skill | Konflik jadwal/komitmen | Tambahkan availability, goal, mode |
| Creator ghosting | Applicant experience buruk | Expiry dan response indicator |
| Acceptance race | Role overbooked | Transaction dan row locking |
| AI washing | Kredibilitas turun | Rule-based sebagai core, AI hanya optional |
| Scope creep | Demo tidak selesai | MoSCoW dan freeze 8 jam sebelum deadline |
| Sensitive data exposure | Hilangnya trust | Data minimization dan access control |
| Stack switching | Waktu development terbuang | Freeze stack setelah 4 jam pertama |

---

## 26. Post-Hackathon Roadmap

### Phase 1: PENS pilot

- 100–300 users.
- Fokus pada competition/project dan study group.
- Partnership dengan Himpunan, UKM, dan komunitas teknologi.
- Ukur activation dan successful team formation.

### Phase 2: Trust and retention

- Collaboration history.
- Verified portfolio evidence.
- Peer endorsement.
- No-show reporting.
- Recurring groups dan calendar sync.

### Phase 3: Campus ecosystem

- Official organization campaigns.
- Mentor matching.
- SSO kampus.
- Calendar integration.
- Aggregated institutional analytics dengan privacy guardrail.

---

## 27. Final Checklist

### Product

- [ ] Problem statement dan target user terkunci.
- [ ] Must-have scope tidak berubah.
- [ ] Core loop berjalan.
- [ ] Score explanation dapat dipahami.

### Research

- [ ] 50–100 respons survei.
- [ ] 5–8 wawancara.
- [ ] 5 usability participants.
- [ ] Klaim abstract sesuai data.

### Engineering

- [ ] Migrations dan seeders berhasil dari database kosong.
- [ ] Authorization diuji.
- [ ] Duplicate application dicegah.
- [ ] Acceptance transaction aman.
- [ ] Production URL stabil.

### Presentation

- [ ] Demo 3–4 menit.
- [ ] Video maksimal 2 menit.
- [ ] Backup tersedia.
- [ ] Pitch deck ringkas.
- [ ] Q&A architecture, scoring, privacy, dan validation siap.

---

## 28. Final Product Statement

> **SkillMatch Campus membantu mahasiswa membentuk study group dan tim lintas disiplin secara lebih cepat dan terukur dengan mengubah pencarian partner yang tersebar menjadi campaign terstruktur, profil berbasis skill dan portofolio, role-specific application, serta transparent compatibility matching berdasarkan kemampuan, jadwal, tujuan, dan komitmen.**
