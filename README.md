# SkillMatch Campus

Web app untuk mencari anggota tim lomba, proyek, riset, organisasi, dan study group di kampus. Pencocokannya memakai skill, level kemahiran, jadwal, tujuan, mode kolaborasi, dan portofolio, dengan skor yang alasannya bisa dibaca.

Creator membuka campaign berisi role, kuota, dan skill yang dibutuhkan. Mahasiswa melamar role yang cocok. Creator meninjau pelamar yang sudah terurut dari skor tertinggi, lalu menerima atau menolak. Pelamar yang diterima masuk ke tim dan mendapat akses workspace privat.

Spesifikasi lengkap ada di `skillmatch-campus-final-integrated-plan.md`.

## Stack

| Bagian | Teknologi |
|---|---|
| Backend | Laravel 13 (PHP 8.5), Sanctum (Bearer token), REST API |
| Database | PostgreSQL (diuji pada versi 18): ENUM, CHECK, FK cascade, UNIQUE, row lock |
| Frontend | React 19, Vite 8, TypeScript, Tailwind CSS 4, React Router 7, lucide-react |
| Test | PHPUnit (93 test, termasuk uji race condition dengan proses paralel) |

## Struktur

```
SkillMatch Campus/
├── backend/        Laravel API (app/Services: MatchScoringService, ApplicationService, ReviewService, CampaignService)
├── frontend/       React SPA (src/pages, src/components); arahan desain di frontend/DESIGN.md
├── database/       schema.sql dan seed.sql hasil export (dokumentasi; aplikasi memakai migrations)
├── docs/           api.md dan koleksi Postman
└── anti-slop/      audit UI dan laporan perbaikannya
```

## Prasyarat

- PHP 8.3+ dengan ekstensi `pdo_pgsql` (dikembangkan dengan 8.5)
- Composer 2
- Node.js 20+ (dikembangkan dengan 24)
- PostgreSQL 14+ yang sedang berjalan

## Setup lokal

### 1. Database

Buat dua database: satu untuk aplikasi, satu untuk test.

```sql
CREATE DATABASE skillmatch;
CREATE DATABASE skillmatch_test;
```

### 2. Backend

```bash
cd backend
composer install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
php artisan key:generate
```

Lalu isi kredensial PostgreSQL di `backend/.env`:

```env
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=skillmatch
DB_USERNAME=postgres
DB_PASSWORD=isi_password_anda
CAMPUS_EMAIL_SUFFIX=ac.id                # email harus berakhiran ini
FRONTEND_URL=http://localhost:5173       # origin yang diizinkan CORS
```

Buat tabel dan data demo:

```bash
php artisan migrate:fresh --seed
php artisan serve --host=127.0.0.1 --port=8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173. Dev server Vite meneruskan `/api` ke `http://127.0.0.1:8000`, jadi `VITE_API_BASE_URL` boleh kosong. Kalau API di-deploy terpisah, isi `VITE_API_BASE_URL` di `frontend/.env` dengan URL API (mis. `https://api.contoh.ac.id`), lalu `npm run build`.

## Akun demo

Semua akun seed memakai kata sandi `password`. Halaman Masuk juga punya tombol isi otomatis.

| Peran | Email | Catatan |
|---|---|---|
| Applicant | `nadia@student.pens.ac.id` | UI/UX designer, profil 100%. Belum melamar role UI/UX di "Inovasi Aplikasi Edukasi GEMASTIK" |
| Creator | `raka@student.pens.ac.id` | Pemilik "Inovasi Aplikasi Edukasi GEMASTIK" |

Data seed berisi 12 mahasiswa fiktif dari berbagai kampus `.ac.id`, 18 skill, 10 campaign dengan semua status, dan 21 lamaran yang sudah berskor.

## Alur demo (PRD 8, happy path)

1. Masuk sebagai **Nadia**. Di Jelajahi ada panel "Rekomendasi untukmu".
2. Buka **Inovasi Aplikasi Edukasi GEMASTIK**. Role UI/UX Designer menampilkan skor; klik "Lihat alasan skor".
3. Klik **Lamar role ini**, isi motivasi (minimal 20 karakter) dan jawaban screening, lalu kirim. Status menjadi Menunggu di **Lamaran saya**.
4. Keluar, lalu masuk sebagai **Raka**. Lonceng notifikasi menampilkan lamaran baru. Buka campaign, lalu **Lihat pelamar**.
5. Pelamar terurut dari skor tertinggi. Buka "Lihat bukti dan alasan skor", lalu **Tandai ditinjau** dan **Terima**.
6. Kembali ke campaign dan klik **Buka workspace tim**. Isi tautan Discord/GitHub dan jadwal pertemuan pertama.
7. Masuk lagi sebagai Nadia: notifikasi "diterima", dan workspace bisa dibuka dari **Lamaran saya**.

## Menjalankan test

```bash
cd backend
php artisan test
```

Test memakai database `skillmatch_test` (lihat `backend/phpunit.xml`). Isinya:
- unit rumus skor per komponen dan batas 0–100;
- auth dan validasi domain;
- profil, campaign, apply, review, accept, workspace, dan notifikasi;
- integritas database (FK, cascade, UNIQUE, CHECK);
- uji race condition yang menjalankan 4 proses PHP terpisah untuk menerima pelamar pada role 1 slot secara bersamaan.

Frontend:

```bash
cd frontend
npm run build   # type-check + build produksi
npm run lint    # oxlint
```

## Dokumentasi

- `docs/api.md`: kontrak REST API, rumus skor, status, dan format error.
- `docs/deploy-vps.md`: deploy ke VPS dengan Docker Compose (Caddy + Laravel + PostgreSQL, HTTPS otomatis), termasuk langkah untuk VM Azure for Students.
- `docs/skillmatch-campus.postman_collection.json`: koleksi Postman siap impor. Panduan pemakaian langkah demi langkah ada di `docs/postman.md`.
- `database/schema.sql` dan `database/seed.sql`: export PostgreSQL dari `migrate:fresh --seed`. Bisa dimuat ke database kosong dengan `psql -d nama_db -f database/schema.sql`, lalu `psql -d nama_db -f database/seed.sql`.
- `frontend/DESIGN.md`: token desain dan alasan tiap keputusan visual.

## Keamanan dan privasi (PRD 16)

- **Akun:** hanya email kampus (domain `.ac.id`, dapat diatur lewat env), dan password di-hash dengan bcrypt.
- **Rate limit:** login, register, dan apply.
- **Hak akses:** hanya creator yang dapat mengedit campaign dan meninjau pelamar, hanya pelamar sendiri yang dapat menarik lamaran, dan workspace hanya untuk anggota tim.
- **Profil publik:** tanpa email, dan jadwal hanya ditampilkan sebagai hari + pagi/siang/sore/malam.
- **Tautan eksternal:** URL portofolio dan workspace harus http/https, dan aplikasi meminta konfirmasi sebelum membuka tautan.
- **Integritas data:** lamaran ganda dicegah oleh UNIQUE di database. Penerimaan pelamar memakai transaksi dan row lock agar kuota tidak terlampaui.
- **Keadilan skor:** skor tidak memakai atribut sensitif dan tidak pernah menolak otomatis; keputusan akhir tetap di tangan creator.

### Catatan `npm audit`

`npm audit` di `frontend/` melaporkan 5 temuan high. Semuanya berasal dari satu advisory: `picomatch` ≤ 4.0.7, ReDoS lewat extglob ([GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf)). `fdir`, `tinyglobby`, `vite`, dan `@vitejs/plugin-react` ikut ditandai karena bergantung padanya.

- **Belum ada versi yang ditambal.** 4.0.7 adalah rilis terbaru per 18 Nov 2026.
- **Jangan jalankan `npm audit fix --force`.** Perintah itu menurunkan Vite ke 6.x, yang tetap ditandai rentan dan lebih tua dari versi yang diuji.
- **Risikonya hanya di tool development.** `picomatch` dipakai Vite saat dev/build untuk mencocokkan pola file dari konfigurasi proyek sendiri. Paket ini tidak masuk bundle produksi; `npm ls picomatch --omit=dev` kosong.
- **Tindak lanjut:** begitu `picomatch` merilis versi tertambal, jalankan `npm update`, atau tambahkan `"overrides": { "picomatch": "<versi tertambal>" }` di `frontend/package.json`.

## Penggunaan AI dan kontribusi pihak ketiga

Proyek ini dibangun dengan bantuan AI secara material. Rinciannya, sesuai ketentuan handbook lomba:

| Tool | Peran |
|---|---|
| **Claude Code** (Anthropic), model **Claude Opus 5.5** | AI coding agent. Menyusun rencana implementasi dari PRD dan menulis sebagian besar kode: backend Laravel, frontend React, migration, seeder, dan test. Juga menyusun dokumentasi (README ini, `docs/api.md`, koleksi Postman, `frontend/DESIGN.md`), menjalankan test dan uji browser otomatis, serta menemukan dan memperbaiki bug. Commit hasil kerja AI ditandai `Co-Authored-By: Claude`. |
| **DesainPakeAI** | Sumber design system (warna, tipografi, spacing, radius) dan prototype halaman Jelajahi yang dipakai sebagai arahan visual. Prototype diadaptasi ke stack ini; fitur prototype yang tidak ada di PRD sengaja tidak diambil (lihat `frontend/DESIGN.md`). |
| **antislop** (plugin Claude Code) | Aturan audit kualitas UI: kontras, target sentuh, fokus keyboard, state kosong/error. Temuan dan perbaikannya tercatat di `anti-slop/`. |

**Peran tim:**
- menyediakan dokumen kebutuhan produk (PRD);
- menyetujui rencana per fase dan 17 asumsi implementasi;
- menetapkan aturan bisnis, misalnya domain email `.ac.id`;
- memberi koreksi UI (skill custom, editor availability berbasis checkbox hari);
- memilih arahan desain dan memilih nomor temuan audit yang diperbaiki;
- memutuskan versi dependensi;
- memeriksa hasil setiap fase secara manual.

Tim tetap bertanggung jawab memahami, menguji, dan memperbaiki seluruh kode. Perilaku aplikasi diverifikasi lewat 93 test PHPUnit dan uji browser (Playwright, di luar repository ini), bukan hanya dari klaim AI.

**Data dan kredensial:**
- Semua data demo bersifat sintetis: 12 mahasiswa, campaign, dan lamaran fiktif. Domain kampus `.ac.id` dipakai hanya agar lolos validasi.
- Aplikasi tidak mengirim email apa pun.
- File `.env` dan kredensial tidak di-commit; yang ada hanya `.env.example` berisi nilai contoh.

**Pustaka dan aset pihak ketiga:**
- Laravel dan Laravel Sanctum (MIT)
- PostgreSQL (PostgreSQL License)
- React, React Router, Vite, Tailwind CSS (MIT)
- lucide-react (ISC)
- font Plus Jakarta Sans (SIL Open Font License 1.1, dimuat dari Google Fonts)

Daftar lengkap dependensi ada di `backend/composer.json` dan `frontend/package.json`. Setiap komponen pihak ketiga tetap mengikuti lisensinya masing-masing.

## Di luar cakupan kode ini

Video demo, pitch deck, proposal, survei, dan usability test (PRD 0 dan 27) tidak dikerjakan di repository ini. Konfigurasi deploy ke VPS (Docker Compose) sudah tersedia; langkahnya ada di `docs/deploy-vps.md`. Fitur Should-have yang ditunda: simpan campaign, analytics, report/block, audit log terpisah, dan ringkasan AI.

## Lisensi

Hak cipta © 2026 Tim Pocyoo (Shevanka Bagus Dwiyudi Kurniawan, Melodia Bunga Chantika, Mohammad Muzakki Romadhoni). **All rights reserved.**

Repository ini dibuka agar kodenya bisa dilihat dan dinilai, tetapi **bukan open source**. Kode, nama, dan logo SkillMatch Campus tidak boleh dipakai, disalin, dimodifikasi, di-deploy ulang, atau diikutkan ke kompetisi lain tanpa izin tertulis. Panitia dan juri STACK 2026 boleh menjalankan dan menguji aplikasi ini untuk keperluan penilaian. Ketentuan lengkap ada di [`LICENSE`](LICENSE).
