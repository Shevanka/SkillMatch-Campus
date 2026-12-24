<p align="center">
  <img src="docs/brand/skillmatch-logo.png" alt="SkillMatch Campus" width="320">
</p>

<p align="center">
  <b>Cari anggota tim lomba, proyek, riset, dan study group yang skill-nya pas, dengan skor kecocokan yang alasannya bisa dibaca.</b>
</p>

<p align="center">
  <a href="https://skillcampus.tech"><img src="https://img.shields.io/badge/Live%20demo-skillcampus.tech-1f4d3a?style=for-the-badge" alt="Live demo"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white" alt="Laravel 13">
  <img src="https://img.shields.io/badge/PHP-8.5-777BB4?logo=php&logoColor=white" alt="PHP 8.5">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose">
  <img src="https://img.shields.io/badge/PHPUnit-96%20tests-3c9a5f" alt="96 PHPUnit tests">
</p>

> **English summary:** SkillMatch Campus is a team-matching web app for university students. Creators open a campaign with roles, quotas, and required skills. Students apply to the roles that fit them. Every applicant gets a transparent 0–100 match score that is broken down into six components (skill, proficiency, schedule, goal, collaboration mode, profile completeness). Built with Laravel 13 + PostgreSQL (REST API) and React 19 + TypeScript. It ships with 96 PHPUnit tests, including a parallel race-condition test, and is deployed with Docker Compose on a single VM with automatic HTTPS. Semifinalist project at STACK 2026 (GDGoC ITB).

---

## Daftar isi

- [Demo](#demo)
- [Screenshot](#screenshot)
- [Fitur utama](#fitur-utama)
- [Cara kerja skor kecocokan](#cara-kerja-skor-kecocokan)
- [Stack dan arsitektur](#stack-dan-arsitektur)
- [Setup lokal](#setup-lokal)
- [Akun demo dan alur demo](#akun-demo)
- [Menjalankan test](#menjalankan-test)
- [Dokumentasi](#dokumentasi)
- [Keamanan dan privasi](#keamanan-dan-privasi-prd-16)
- [Tim](#tim)
- [Lisensi](#lisensi)

## Demo

🌐 **Live:** [skillcampus.tech](https://skillcampus.tech)

![Demo skor kecocokan dan alasannya](docs/screenshots/demo-skor-kecocokan.gif)

Alurnya: creator membuka campaign berisi role, kuota, dan skill yang dibutuhkan. Mahasiswa melamar role yang cocok. Creator meninjau pelamar yang sudah terurut dari skor tertinggi, lalu menerima atau menolak. Pelamar yang diterima masuk ke tim dan mendapat akses workspace privat.

## Screenshot

| Jelajahi campaign + rekomendasi | Skor kecocokan dan alasannya |
| :---: | :---: |
| ![Jelajahi campaign](docs/screenshots/01-jelajahi-campaign.png) | ![Skor kecocokan](docs/screenshots/02-skor-kecocokan.png) |

| Pelamar terurut dari skor (creator) | Workspace tim privat |
| :---: | :---: |
| ![Pelamar terurut skor](docs/screenshots/03-pelamar-terurut-skor.png) | ![Workspace tim](docs/screenshots/04-workspace-tim.png) |

| Mode gelap | Tampilan mobile |
| :---: | :---: |
| ![Mode gelap](docs/screenshots/05-mode-gelap.png) | <img src="docs/screenshots/06-mobile-skor.png" alt="Tampilan mobile" width="260"> |

## Fitur utama

- **Auth email kampus:** hanya email berakhiran `.ac.id` (bisa diatur lewat env), token Bearer lewat Laravel Sanctum.
- **Profil skill:** skill dan level (Beginner–Advanced, termasuk skill custom), jadwal mingguan, tujuan, mode kolaborasi, dan portofolio.
- **Campaign dan role:** lomba, proyek, riset, organisasi, atau study group, dengan kuota per role, skill wajib/opsional, dan pertanyaan screening.
- **Discovery:** pencarian dan filter (tipe, mode, skill, deadline, status), plus panel "Rekomendasi untukmu".
- **Skor kecocokan transparan:** setiap pelamar mendapat skor 0–100 beserta rincian per komponen dan daftar alasan.
- **Review pelamar:** pelamar terurut dari skor tertinggi; creator bisa tandai ditinjau, terima, atau tolak.
- **Kuota aman:** penerimaan memakai transaksi + row lock sehingga slot tidak terlampaui walau diklik bersamaan.
- **Workspace tim privat:** tautan grup komunikasi, repository, task board, dan jadwal pertemuan pertama, hanya untuk anggota.
- **Notifikasi in-app**, mode terang/gelap, dan layout responsif.

## Cara kerja skor kecocokan

Skor dihitung rule-based oleh `MatchScoringService` dari enam komponen:

| Komponen | Bobot |
|---|---:|
| Kecocokan skill (wajib + opsional) | 35 |
| Level kemahiran vs minimum yang diminta | 20 |
| Kecocokan jadwal | 20 |
| Kesamaan tujuan | 10 |
| Mode kolaborasi | 10 |
| Kelengkapan profil | 5 |
| **Total** | **100** |

Skor tidak memakai atribut sensitif dan tidak pernah menolak otomatis. Skor hanya alat bantu; keputusan akhir tetap di tangan creator. Rumus lengkap ada di [`docs/api.md`](docs/api.md).

## Stack dan arsitektur

| Bagian | Teknologi |
|---|---|
| Backend | Laravel 13 (PHP 8.5), Sanctum (Bearer token), REST API |
| Database | PostgreSQL (diuji pada versi 18): ENUM, CHECK, FK cascade, UNIQUE, row lock |
| Frontend | React 19, Vite 8, TypeScript, Tailwind CSS 4, React Router 7, lucide-react |
| Test | PHPUnit (96 test, termasuk uji race condition dengan proses paralel) |
| Deploy | Docker Compose di satu VM: Caddy (frontend + HTTPS otomatis + reverse proxy `/api`), Laravel API, PostgreSQL internal |

```
SkillMatch-Campus/
├── backend/        Laravel API (app/Services: MatchScoringService, ApplicationService, ReviewService, CampaignService)
├── frontend/       React SPA (src/pages, src/components); arahan desain di frontend/DESIGN.md
├── database/       schema.sql dan seed.sql hasil export (dokumentasi; aplikasi memakai migrations)
├── deploy/         Caddyfile, Dockerfile web, dan skrip backup server
├── docs/           api.md, deploy-vps.md, koleksi Postman, brand, dan screenshot
└── anti-slop/      audit kualitas UI (kontras, target sentuh, fokus keyboard) dan laporan perbaikannya
```

Spesifikasi produk lengkap ada di [`skillmatch-campus-final-integrated-plan.md`](skillmatch-campus-final-integrated-plan.md).

## Setup lokal

### Prasyarat

- PHP 8.3+ dengan ekstensi `pdo_pgsql` (dikembangkan dengan 8.5)
- Composer 2
- Node.js 20+ (dikembangkan dengan 24)
- PostgreSQL 14+ yang sedang berjalan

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

### Deploy ke VPS

Langkah lengkap (Docker Compose, HTTPS otomatis, backup harian, update satu baris) ada di [`docs/deploy-vps.md`](docs/deploy-vps.md).

<a id="akun-demo"></a>

## Akun demo

Akun berikut dibuat oleh seeder di instalasi lokal. Semua akun seed memakai kata sandi `password`, dan halaman Masuk punya tombol isi otomatis.

| Peran | Email | Catatan |
|---|---|---|
| Applicant | `nadia@student.pens.ac.id` | UI/UX designer, profil 100%. Belum melamar role UI/UX di "Inovasi Aplikasi Edukasi GEMASTIK" |
| Creator | `raka@student.pens.ac.id` | Pemilik "Inovasi Aplikasi Edukasi GEMASTIK" |

Data seed berisi 12 mahasiswa fiktif dari berbagai kampus `.ac.id`, 18 skill, 10 campaign dengan semua status, dan 21 lamaran yang sudah berskor.

### Alur demo (happy path)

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

Selain itu, alur utama juga diuji lewat uji browser otomatis (Playwright, di luar repository ini).

Frontend:

```bash
cd frontend
npm run build   # type-check + build produksi
npm run lint    # oxlint
```

## Dokumentasi

- [`docs/api.md`](docs/api.md): kontrak REST API, rumus skor, status, dan format error.
- [`docs/deploy-vps.md`](docs/deploy-vps.md): deploy ke VPS dengan Docker Compose (Caddy + Laravel + PostgreSQL, HTTPS otomatis), termasuk langkah untuk VM Azure for Students.
- [`docs/skillmatch-campus.postman_collection.json`](docs/skillmatch-campus.postman_collection.json): koleksi Postman siap impor. Panduan pemakaiannya ada di [`docs/postman.md`](docs/postman.md).
- `database/schema.sql` dan `database/seed.sql`: export PostgreSQL dari `migrate:fresh --seed`. Bisa dimuat ke database kosong dengan `psql -d nama_db -f database/schema.sql`, lalu `psql -d nama_db -f database/seed.sql`.
- [`frontend/DESIGN.md`](frontend/DESIGN.md): token desain dan alasan tiap keputusan visual.
- [`docs/brand/`](docs/brand/): logo dan filosofi desainnya.

## Keamanan dan privasi (PRD 16)

- **Akun:** hanya email kampus (domain `.ac.id`, dapat diatur lewat env), dan password di-hash dengan bcrypt.
- **Rate limit:** login, register, dan apply.
- **Hak akses:** hanya creator yang dapat mengedit campaign dan meninjau pelamar, hanya pelamar sendiri yang dapat menarik lamaran, dan workspace hanya untuk anggota tim.
- **Profil publik:** tanpa email, dan jadwal hanya ditampilkan sebagai hari + pagi/siang/sore/malam.
- **Tautan eksternal:** URL portofolio dan workspace harus http/https, dan aplikasi meminta konfirmasi sebelum membuka tautan.
- **Integritas data:** lamaran ganda dicegah oleh UNIQUE di database. Penerimaan pelamar memakai transaksi dan row lock agar kuota tidak terlampaui.
- **Keadilan skor:** skor tidak memakai atribut sensitif dan tidak pernah menolak otomatis; keputusan akhir tetap di tangan creator.
- **Data dan kredensial:** semua data demo bersifat sintetis. File `.env` dan kredensial tidak di-commit; yang ada hanya `.env.example` berisi nilai contoh. Aplikasi tidak mengirim email apa pun.

### Catatan `npm audit`

`npm audit` di `frontend/` melaporkan 5 temuan high. Semuanya berasal dari satu advisory: `picomatch` ≤ 4.0.7, ReDoS lewat extglob ([GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf)). `fdir`, `tinyglobby`, `vite`, dan `@vitejs/plugin-react` ikut ditandai karena bergantung padanya.

- **Belum ada versi yang ditambal.** 4.0.7 adalah rilis terbaru per 18 Nov 2026.
- **Jangan jalankan `npm audit fix --force`.** Perintah itu menurunkan Vite ke 6.x, yang tetap ditandai rentan dan lebih tua dari versi yang diuji.
- **Risikonya hanya di tool development.** `picomatch` dipakai Vite saat dev/build untuk mencocokkan pola file dari konfigurasi proyek sendiri. Paket ini tidak masuk bundle produksi; `npm ls picomatch --omit=dev` kosong.
- **Tindak lanjut:** begitu `picomatch` merilis versi tertambal, jalankan `npm update`, atau tambahkan `"overrides": { "picomatch": "<versi tertambal>" }` di `frontend/package.json`.

## Tim

Tim **Pocyoo**, semifinalis STACK 2026 (GDGoC ITB), Case 1: Smarter Campus and Learning.

| Nama | Peran |
|---|---|
| [Shevanka Bagus Dwiyudi Kurniawan](https://github.com/Shevanka) | Team Leader & Backend Developer |
| Melodia Bunga Chantika | UI/UX Designer & Presenter |
| Mohammad Muzakki Romadhoni | Frontend Developer |

## Pustaka dan aset pihak ketiga

- Laravel dan Laravel Sanctum (MIT)
- PostgreSQL (PostgreSQL License)
- React, React Router, Vite, Tailwind CSS (MIT)
- lucide-react (ISC)
- font Plus Jakarta Sans (SIL Open Font License 1.1, dimuat dari Google Fonts)

Daftar lengkap dependensi ada di `backend/composer.json` dan `frontend/package.json`. Setiap komponen pihak ketiga tetap mengikuti lisensinya masing-masing.

## Di luar cakupan repository ini

Video demo, pitch deck, proposal, survei, dan usability test disimpan di luar repository ini. Fitur Should-have yang ditunda: simpan campaign, analytics, report/block, audit log terpisah, dan ringkasan AI.

## Lisensi

Hak cipta © 2026 Tim Pocyoo (Shevanka Bagus Dwiyudi Kurniawan, Melodia Bunga Chantika, Mohammad Muzakki Romadhoni). **All rights reserved.**

Repository ini dibuka agar kodenya bisa dilihat dan dinilai, tetapi **bukan open source**. Kode, nama, dan logo SkillMatch Campus tidak boleh dipakai, disalin, dimodifikasi, di-deploy ulang, atau diikutkan ke kompetisi lain tanpa izin tertulis. Panitia dan juri STACK 2026 boleh menjalankan dan menguji aplikasi ini untuk keperluan penilaian. Ketentuan lengkap ada di [`LICENSE`](LICENSE).
