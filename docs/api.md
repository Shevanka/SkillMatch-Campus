# SkillMatch Campus REST API

Base URL lokal: `http://127.0.0.1:8000/api`. Lewat dev server frontend: `http://localhost:5173/api` (proxy Vite).

## Konvensi

- **Auth:** Bearer token Sanctum. Ambil token dari `POST /login` atau `POST /register`, lalu kirim `Authorization: Bearer <token>`. Kirim juga `Accept: application/json`.
- **Format:** JSON. Objek tunggal dan daftar tanpa paginasi dikirim tanpa pembungkus `data`. Daftar berpaginasi (`GET /campaigns`) berbentuk `{ data, links, meta }`.
- **Waktu:** ISO 8601 dengan offset, mis. `2026-12-01T19:00:00+07:00`. Server menyimpan dan mengembalikan UTC.
- **Hari:** ISO, 1 = Senin sampai 7 = Minggu. Jam memakai `HH:MM`.
- **Error** (pesan berbahasa Indonesia):

| Status | Arti | Bentuk |
|---|---|---|
| 401 | Belum login atau token tidak berlaku | `{ "message": "Sesi Anda berakhir. Silakan masuk kembali." }` |
| 403 | Bukan pemilik atau bukan anggota | `{ "message": "..." }` |
| 404 | Data tidak ada, termasuk campaign Draft milik orang lain | `{ "message": "Data tidak ditemukan." }` |
| 422 | Validasi atau aturan bisnis | `{ "message": "...", "errors": { "field": ["..."] } }` |
| 429 | Rate limit | `{ "message": "..." }` |

Aturan bisnis yang gagal memakai kunci `errors.application`, `errors.profile`, `errors.roles`, atau `errors.status`.

- **Rate limit:** login 5/menit per email+IP dan 20/menit per IP; register 10/menit; apply 10/menit per pengguna.

## Status

- **Campaign:** `Draft → Open → Closed / In Progress → Completed`. Campaign Open yang deadline-nya lewat dikembalikan sebagai `effective_status: "Closed"`. Campaign otomatis menjadi `In Progress` saat semua role penuh.
- **Application:** `Pending → Reviewed → Accepted / Rejected`. Pelamar bisa menarik lamaran (`Withdrawn`) selama statusnya masih Pending atau Reviewed.

## Authentication

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| POST | `/register` | - | `full_name, email (berakhiran .ac.id), password (min 8), password_confirmation`. 201 → `{ token, user }` |
| POST | `/login` | - | `email, password` → `{ token, user }` |
| POST | `/logout` | ✓ | Mencabut token aktif |
| GET | `/me` | ✓ | Profil lengkap, termasuk email, jam availability persis, dan `completeness` |

## Profil

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/users/{id}` | ✓ | Profil publik: tanpa email, availability diringkas menjadi hari + Pagi/Siang/Sore/Malam |
| PATCH | `/me/profile` | ✓ | `full_name, study_program, cohort_year, domicile, interest_category, bio, preferred_mode (Online/Offline/Hybrid), goal (Study/Competition/Project/Research/Organization), open_to_collaborate` |
| GET | `/skills` | - | Katalog skill |
| POST | `/me/skills` | ✓ | `skill_id` atau `skill_name` (skill custom dibuat otomatis), `proficiency_level (Beginner/Intermediate/Advanced)`. Skill yang sudah ada diperbarui levelnya |
| DELETE | `/me/skills/{skillId}` | ✓ | |
| POST | `/me/portfolios` | ✓ | `title, description?, project_url? (http/https), project_date? (≤ hari ini)` → 201 |
| PATCH / DELETE | `/me/portfolios/{id}` | ✓ pemilik | 403 untuk selain pemilik |
| PATCH | `/me/availability` | ✓ | `slots: [{ day_of_week, start_time, end_time }]`. Mengganti seluruh slot; slot di hari yang sama tidak boleh tumpang tindih |

## Campaign

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/campaigns` | - | Filter: `q, type, skill_id, mode, deadline_before (YYYY-MM-DD), status (open/closed/in_progress/completed/all, default open), sort (deadline/newest/match), page`. 12 per halaman. Draft tidak pernah tampil. Bila login, tiap item berisi `my_match: { role_id, role_name, score, reasons[], application_status }` untuk role paling cocok (null untuk campaign sendiri dan tamu). `sort=match` mengurutkan dari skor tertinggi; untuk tamu sama dengan `deadline` |
| GET | `/campaigns/{id}` | opsional | Detail: role, skill, sisa slot, `is_owner`, `has_team`, `is_team_member`. Draft milik orang lain → 404 |
| GET | `/me/campaigns` | ✓ | Semua campaign milik saya, termasuk Draft |
| POST | `/campaigns` | ✓ | Dibuat sebagai Draft. Wajib profil minimum lengkap dan minimal 1 role. Lihat contoh body di bawah |
| PATCH | `/campaigns/{id}` | ✓ creator | Field parsial; `roles` dan `meeting_slots` disinkronkan. Role yang sudah punya pelamar tidak dapat dihapus |
| POST | `/campaigns/{id}/publish` | ✓ creator | Draft → Open (deadline harus di masa depan) |
| PATCH | `/campaigns/{id}/status` | ✓ creator | `status`: Open↔Closed, Closed→In Progress/Completed, In Progress→Completed |
| POST | `/campaigns/{id}/roles` | ✓ creator | Tambah satu role |

Contoh body `POST /campaigns`:

```json
{
  "title": "Tim Hackathon Smart Campus",
  "type": "Competition",
  "description": "Membangun aplikasi smart campus.",
  "expected_output": "Prototype dan proposal",
  "registration_deadline": "2026-12-10T23:59:00+07:00",
  "collaboration_start": "2026-12-12",
  "collaboration_end": "2027-01-20",
  "mode": "Hybrid",
  "location": "Surabaya",
  "commitment_hours_per_week": 8,
  "meeting_slots": [{ "day_of_week": 6, "start_time": "09:00", "end_time": "12:00" }],
  "roles": [
    {
      "role_name": "UI/UX Designer",
      "slots_needed": 1,
      "requirements": "Riset pengguna dan prototype",
      "screening_question": "Ceritakan proyek desainmu.",
      "strict_required_skills": false,
      "skills": [
        { "skill_id": 8, "minimum_proficiency": "Advanced", "is_required": true },
        { "skill_name": "UI Research", "minimum_proficiency": "Intermediate", "is_required": false }
      ]
    }
  ]
}
```

## Matching dan lamaran

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/campaigns/{id}/match` | ✓ | Preview skor per role untuk pengguna login: `{ roles: [{ role_id, match, can_apply, blockers[], my_application }] }`. Tidak disimpan |
| GET | `/me/recommendations?limit=6` | ✓ | Campaign terbuka yang belum dilamar, diurutkan dari skor role terbaik: `[{ campaign, role, match }]` |
| POST | `/roles/{roleId}/applications` | ✓ | `cover_letter (20–500), screening_answer (wajib bila role punya pertanyaan)`. 201, status Pending, skor + penjelasan disimpan. Creator diberi notifikasi |
| GET | `/me/applications` | ✓ | Tracker lamaran, terbaru dulu |
| PATCH | `/applications/{id}/withdraw` | ✓ pelamar | Hanya saat Pending/Reviewed |

Hard constraint saat apply (422, `errors.application`): campaign ditutup atau deadline lewat, role penuh, pelamar adalah creator, sudah pernah melamar role yang sama, profil minimum belum lengkap, atau role strict dan skill wajib tidak terpenuhi.

Bentuk `match` (juga `match_explanation` yang tersimpan):

```json
{
  "version": 1,
  "score": 90,
  "components": {
    "skill": { "label": "Kecocokan skill", "weight": 35, "value": 1, "points": 35 },
    "proficiency": { "label": "Level kemahiran", "weight": 20, "value": 1, "points": 20 },
    "schedule": { "label": "Kecocokan jadwal", "weight": 20, "value": 0.5, "points": 10 },
    "goal": { "label": "Kesamaan tujuan", "weight": 10, "value": 1, "points": 10 },
    "mode": { "label": "Mode kolaborasi", "weight": 10, "value": 1, "points": 10 },
    "completeness": { "label": "Kelengkapan profil", "weight": 5, "value": 1, "points": 5 }
  },
  "reasons": [
    { "status": "ok", "text": "1 dari 1 skill wajib terpenuhi", "component": "skill" },
    { "status": "missing", "text": "Belum tersedia Sabtu 09.00–12.00", "component": "schedule" }
  ],
  "strict_unmet": false
}
```

`reasons[].component` belum ada pada `match_explanation` lama yang tersimpan sebelum redesign v2.

### Rumus skor (PRD 7)

`Score = 35% skill + 20% level + 20% jadwal + 10% tujuan + 10% mode + 5% kelengkapan profil`, dengan nilai 0–100.

- **Skill:** 80% rasio skill wajib yang dimiliki ditambah 20% rasio skill opsional. Kalau salah satu kelompok kosong, kelompok lain bernilai 100%. Role tanpa skill = 1.
- **Level:** rata-rata per skill role. Memenuhi minimum = 1, satu level di bawah = 0,5, lebih rendah atau tidak punya skill = 0.
- **Jadwal:** jumlah meeting slot yang seluruh rentangnya tercakup availability di hari yang sama (rentang yang bersambung digabung), dibagi total slot. Campaign tanpa slot = 1.
- **Tujuan:** sama = 1; berdekatan = 0,5 (Competition↔Project, Project↔Research, Study↔Research, Organization↔Project); lainnya atau kosong = 0.
- **Mode:** sama = 1, salah satu Hybrid = 0,5, Online vs Offline atau kosong = 0.
- **Kelengkapan:** bobot bio 1, prodi + angkatan 1, minat 1, mode + tujuan 1, skill 2, availability 2, portofolio 2.

## Review creator dan tim

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/campaigns/{id}/applications` | ✓ creator | Pelamar per role (beserta `skills` minimum role), diurutkan dari skor tertinggi, beserta profil publik, skill, portofolio, motivasi, dan alasan skor |
| PATCH | `/applications/{id}/review` | ✓ creator | Pending → Reviewed, pelamar diberi notifikasi |
| PATCH | `/applications/{id}/accept` | ✓ creator | Transaksi dengan row lock (PRD 11.7): cek kuota, buat tim bila belum ada (creator ikut menjadi anggota), tambah anggota, kirim notifikasi, campaign menjadi In Progress bila semua role penuh. Role penuh → 422 |
| PATCH | `/applications/{id}/reject` | ✓ creator | Pending/Reviewed → Rejected, pelamar diberi notifikasi |
| GET | `/campaigns/{id}/team` | ✓ anggota | Workspace: anggota dan tautan. 404 bila tim belum terbentuk, 403 bila bukan anggota |
| PATCH | `/teams/{id}/workspace` | ✓ creator | `team_name, communication_url, repository_url, task_board_url (http/https), first_meeting_at` |

## Notifikasi

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/me/notifications?unread=1&limit=50` | ✓ | `{ unread_count, data: [{ notification_id, type, message, link, is_read, created_at }] }` |
| PATCH | `/notifications/{id}/read` | ✓ pemilik | |
| POST | `/me/notifications/read-all` | ✓ | `{ marked, unread_count: 0 }` |

Tipe notifikasi: `application_received` (ke creator), `application_reviewed`, `application_accepted`, `application_rejected` (ke pelamar).
