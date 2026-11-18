# Mencoba API dengan Postman

Koleksi Postman berisi 36 request untuk semua endpoint SkillMatch Campus. Tersedia dalam dua bentuk dengan isi yang sama:

| File | Untuk siapa |
|---|---|
| `docs/skillmatch-campus.postman_collection.json` | **Siapa pun** (juri, anggota tim): cukup di-import ke Postman |
| `docs/SkillMatch Campus API/` + `.postman/` + `postman/` | **Workspace Postman pemilik repo.** Postman membuat folder ini otomatis saat folder proyek dibuka sebagai workspace lokal (satu file YAML per request, agar bisa ikut Git). Jangan diedit manual |

## Cara pakai, langkah demi langkah

### 1. Siapkan

- **API lokal:** jalankan backend (`cd backend` lalu `php artisan serve --host=127.0.0.1 --port=8000`).
- **API online (Render):** tidak perlu menjalankan apa pun, tapi buka dulu `https://skillmatch-campus-api.onrender.com/up` dan tunggu sampai tampil, karena server gratis butuh sekitar 1 menit untuk bangun.

### 2. Buka koleksinya

- **Kalau folder proyek ini sudah jadi workspace Postman Anda:** koleksi **SkillMatch Campus API** sudah ada di sidebar kiri.
- **Kalau belum:** di Postman klik **Import**, lalu pilih file `docs/skillmatch-campus.postman_collection.json`.

### 3. Login dulu (wajib)

1. Buka folder **Authentication**, pilih **Login (Raka, creator)** atau **Login (Nadia, applicant)**.
2. Klik **Send**. Respons berisi `token`, dan token itu **otomatis tersimpan**. Tidak perlu disalin.
3. Semua request lain sekarang memakai akun tersebut. Untuk berganti akun, jalankan request Login yang lain.

### 4. Kirim request lain

Pilih request mana saja, lalu **Send**. Beberapa request memakai ID, misalnya `{{campaign_id}}` dan `{{application_id}}`. Untuk mengganti nilainya:

1. Klik nama koleksi **SkillMatch Campus API**, lalu buka tab **Variables**.
2. Ubah nilai `campaign_id`, `role_id`, `application_id`, `team_id`, atau `user_id`.
3. Klik **Save** (Ctrl+S).

ID bisa dilihat dari respons request lain. Contoh: **Discover campaigns** menampilkan `campaign_id`, dan **Applicants per role** menampilkan `application_id`.

### 5. Pindah ke API online

Di tab **Variables** koleksi, ubah `base_url`:

| Tujuan | Nilai `base_url` |
|---|---|
| Lokal | `http://127.0.0.1:8000/api` |
| Online (Render) | `https://skillmatch-campus-api.onrender.com/api` |

Simpan, lalu **login ulang**, karena token lokal tidak berlaku di server online.

## Alur demo singkat lewat Postman

1. **Login (Nadia, applicant)**
2. **Discover campaigns**: catat `campaign_id` dan `role_id` yang masih dibuka
3. **Match preview per role**: skor dan alasan per role
4. **Apply to role**: kirim lamaran (ganti `role_id` dulu)
5. **Login (Raka, creator)**
6. **Applicants per role**: catat `application_id`
7. **Mark reviewed**, lalu **Accept**
8. **Team workspace**: tim terbentuk

Request **Apply to role** dan **Accept** hanya berhasil kalau creator, role, dan pelamarnya cocok. Raka hanya bisa menerima pelamar di campaign miliknya sendiri, dan Nadia tidak bisa melamar role yang sudah pernah ia lamar.

## Arti pesan error

| Kode | Artinya | Yang perlu dilakukan |
|---|---|---|
| 401 | Belum login atau token kedaluwarsa | Jalankan request Login lagi |
| 403 | Akun ini tidak berhak | Pakai akun yang benar, mis. Raka untuk endpoint creator |
| 404 | ID tidak ada | Cek nilai variabel ID |
| 422 | Isian atau aturan tidak terpenuhi | Baca `message` dan `errors` di respons, mis. "Anda sudah pernah melamar role ini." |
| 429 | Terlalu sering | Tunggu sekitar 1 menit |
| Tidak ada respons | Server mati atau sedang bangun | Jalankan `php artisan serve`, atau buka `/up` untuk server online |

Detail setiap endpoint ada di `docs/api.md`.
