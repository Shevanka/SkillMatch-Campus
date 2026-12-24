# DESIGN.md: SkillMatch Campus

Sumber arahan: design system "KampusMatch Skill Hub" dari DesainPakeAI (diekspor 2026-11-18, revisi `sha256-59d379ae68fb8188`).
Yang diambil hanya data desain (warna, tipografi, spacing, radius, komponen, layout shell). Perilaku tetap mengikuti PRD.

Design Read: aplikasi web kerja (discovery + form) untuk mahasiswa yang mencari tim, bahasa visual tenang ala alat kampus, dial **ENERGY 1 / RHYTHM 2 / MOTION 1**.

## Token

| Token | Terang | Gelap | Catatan |
|---|---|---|---|
| canvas | #F3F6F2 | #131612 | latar halaman |
| surface | #FFFFFF | #1B1F19 | kartu, sidebar, header |
| muted | #ECF0EA | #252A23 | panel pendukung, hover |
| line / line-strong | #DCE2DA / #C5CCC2 | #30362E / #3F463C | garis dekoratif |
| control | #899286 | #6E786B | batas input, 3,2:1 (WCAG 1.4.11) |
| ink / ink-muted | #1A2018 / #5C6559 | #E6EBE4 / #A8B2A5 | teks, minimal 5,3:1 |
| ink-subtle | #7C857A | #8E978A | hanya non-teks (3,8:1 di terang) |
| primary (+hover, soft, on) | #1F4D3C | #86C4A2 | aksi utama, status aktif |
| accent (+ink, soft) | #B4522A | #E59872 | satu aksen: avatar "ini Anda" |
| success / warning / danger | #256B45 / #8A5A12 / #9C3327 | #7FCB9C / #E2B566 / #F2968A | status semantik |
| focus | #2563EB | #7EA8FF | outline fokus 2px |

Tema gelap tidak ada di design system asli. Hue-nya sama, kecerahannya dibalik, dan semua pasangan teks dicek ≥4,5:1.

Tipografi: Plus Jakarta Sans 400–700 (Google Fonts). Skala: caption 12, label 13, body-sm 13, body 14, heading-sm 16, heading-md 20, heading-lg 28.
Radius: control 8px, card 14px, pill 999px.

## Alasan keputusan (R-31)

- **Warna hijau hutan + krem:** dari design system pemilik. Nuansanya akademik dan tenang, jauh dari biru-ungu generik.
- **Satu aksen terakota:** hanya untuk hal yang menyangkut pengguna itu sendiri: avatar inisialnya, irisan pada lambang skor, angka notifikasi belum dibaca, dan titik "baru" di daftar notifikasi. Tidak dipakai di tombol aksi atau status.
- **Status = warna semantik + label teks:** Dibuka (success), Ditutup (warning), Berjalan (primary), Selesai/Draft (netral). Warna tidak pernah jadi satu-satunya penanda.
- **Level skill satu hue:** Beginner (muted), Intermediate (primary-soft), Advanced (primary solid). Intensitas naik sesuai level, bukan tiga warna berbeda.
- **Plus Jakarta Sans:** dipilih design system. Huruf geometris buatan Indonesia, cocok untuk produk kampus lokal.
- **Layout sidebar 248px + header:** dari prototype app-shell. Navigasi tetap terlihat di desktop; di bawah 1024px menjadi drawer `<dialog>` (Escape menutup).
- **Kartu tanpa bayangan:** hierarki dibangun lewat permukaan. Konten utama memakai surface + garis; info pendukung (kelengkapan profil, ringkasan campaign) memakai muted tanpa garis; aksi creator memakai primary-soft. Bayangan hanya muncul di segmented control aktif, untuk menandai pilihan yang "terangkat".
- **Motif identitas: titik slot.** Satu titik per slot role: garis = kosong, penuh = sudah ada anggota diterima. Jumlahnya selalu ikut tertulis (mis. 1/4). Dipakai di kartu Jelajahi, detail role, Campaign saya, dan Landing.
- **Ikon lucide:** hanya di tempat yang punya makna (navigasi, mode/lokasi, jam, deadline, centang skill). Dipakai karena prototype memakainya, bukan sebagai dekorasi.
- **Panah:** ↗ hanya pada tautan eksternal (keluar dari aplikasi, tab baru, dengan konfirmasi). → hanya pada "Lihat role", satu-satunya tautan pindah halaman di kartu.
- **Gerak (MOTION 1):** hanya transisi warna hover 140–200ms, spinner, dan bar kelengkapan. Semuanya berhenti di `prefers-reduced-motion`.
- **RHYTHM 2:** halaman memakai pola konsisten (judul, filter/form, daftar + sidebar), dengan jeda berupa Landing dua kolom dan blok CTA primary.
- **Target sentuh:** tombol dan input minimal 44px. Kontrol ringkas (36–40px) hanya untuk pointer halus; di perangkat sentuh menjadi 44px (`pointer-coarse`).

## Redesign v2 (2026-12-25)

Desain: file Figma "SkillMatch Campus - Redesign v2". Dial tetap ENERGY 1 / RHYTHM 2 / MOTION 1. Bagian ini menggantikan keputusan di atas bila berbeda.

- **Lambang skor:** dua lingkaran logo yang makin beririsan saat skor naik; skor 100 membentuk logo utuh. Menggantikan pill hijau/kuning/merah, karena merah membuat skor rendah terasa seperti kesalahan. Angka selalu tertulis.
- **Satu bar skor:** lebar tiap ruas sama dengan bobot komponennya. Menggantikan enam bar terpisah.
- **Jelajahi:** satu kartu besar untuk campaign paling cocok, sisanya daftar bersekat. Kelompok "Cocok dengan profil Anda" dimulai dari skor 55 (`GOOD_MATCH`).
- **Tanpa bilah atas di desktop:** notifikasi, tema, dan "Buat campaign" pindah ke sidebar. Bilah atas hanya ada di bawah 1024px.
- **Tenggat:** selalu ditulis dengan kata ("Ditutup 7 hari lagi"). Warna danger hanya untuk 3 hari atau kurang.
- **Netral satu hue (105):** dulu bergeser antara 75 dan 120.
- **Teks 12-13px memakai Medium (500):** Regular terlalu tipis di ukuran itu.
- **Dialog konfirmasi sendiri (`useConfirm`):** tombolnya menyebut tindakan, mis. "Terima Nadia". Jangan memakai `window.confirm`.
- **Sapaan:** "Anda" di seluruh teks aplikasi. Teks yang ditulis pengguna tidak diubah.

## Yang sengaja tidak diambil dari prototype

- Fitur simpan/bookmark campaign, filter komitmen minimum, dan breakdown 5 faktor: tidak ada di PRD. Skor kecocokan mengikuti rumus PRD (6 faktor) dan dibangun di Fase 3.
- Kotak cari di header: duplikat pencarian di Jelajahi dan tanpa label terlihat.
- Badge "Email kampus terverifikasi": aplikasi hanya memvalidasi domain `.ac.id`, tidak mengirim email verifikasi, jadi klaim itu tidak benar.
- Bookmark dan "Kecocokan per faktor" versi prototype diganti dengan rincian 6 komponen sesuai rumus PRD.
