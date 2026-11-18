# Follow-up audit 001 (2026-11-18)

Disetujui: semua nomor (1–19). Arahan visual: design system DesainPakeAI, dicatat di `frontend/DESIGN.md`.
Design Read: aplikasi web kerja untuk mahasiswa pencari tim, bahasa visual tenang, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

| # | Status | Perbaikan | Bukti |
|---|---|---|---|
| 1 | Selesai | Token warna, tipografi, radius, dan shell sidebar dari design system. Palet bawaan Tailwind dimatikan (`--color-*: initial`). | `index.css`, `Layout.tsx`, `DESIGN.md` |
| 2 | Selesai | `cursor: pointer` di base layer untuk semua kontrol aktif, `not-allowed` untuk disabled. Tombol punya hover, active (`translate-y-px`), dan disabled (opacity). | Browser: computed cursor button dan select = `pointer` |
| 3 | Selesai | `slate-400` dihapus. Semua pasangan teks ≥4,5:1 di terang dan gelap; batas input 3,2:1. `ink-subtle` (3,8:1) tidak dipakai untuk teks. | Hitung kontras (tabel di DESIGN.md) |
| 4 | Selesai | Outline fokus global 2px warna focus. Baris Campaign saya tidak lagi `outline-none`. | Browser: Tab ke baris = `solid 2px` |
| 5 | Selesai | Tombol, input, dan checkbox ≥44px. Kontrol ringkas menjadi 44px di perangkat sentuh. Baris jam ditumpuk di HP. | Browser 375px: 0 target <44px di 8 halaman; input jam 108px |
| 6 | Selesai | Favicon = brand mark dari design system (ikon git-merge di kotak hijau). | `public/favicon.svg` |
| 7 | Selesai | Label terlihat untuk kotak cari, nama skill, tingkat, minimum, dan jam Mulai/Selesai. | Kode + browser (locator berbasis label) |
| 8 | Selesai | `usePageTitle` di tiap halaman, ditambah landmark `<footer>`. | Browser: 10/10 judul unik |
| 9 | Selesai | Media query `prefers-reduced-motion` global. | Browser reduced-motion: durasi spinner 0,00001s |
| 10 | Selesai | Gagal `/skills` menampilkan peringatan + tombol muat ulang (profil, form campaign, Jelajahi). Skill tetap bisa diketik manual. | Browser: request di-abort, pesan muncul, retry pulih |
| 11 | Selesai | Click-through Chrome (playwright-core): 57/57 langkah PASS, konsol bersih (selain abort yang disengaja). | Rincian di bawah |
| 12 | Selesai | Plus Jakarta Sans dimuat dari Google Fonts; alasannya ada di DESIGN.md. | `index.html` |
| 13 | Selesai | Card tanpa shadow, dengan tiga tingkat: plain, quiet (muted), dan primary-soft (panel creator). | `ui.tsx` Card, DESIGN.md |
| 14 | Selesai | ↗ dipertahankan khusus tautan eksternal (ikon + teks sr-only), alasannya tertulis. | `ExternalLink.tsx` |
| 15 | Selesai | Identitas: palet hijau-terakota, brand mark, motif titik slot. | DESIGN.md |
| 16 | Selesai | Palet: primary + 1 aksen + 3 warna semantik. Level skill satu hue. | `constants.ts` |
| 17 | Selesai | CTA menjadi "Cari tim yang butuh skill-mu" dan "Daftar dengan email kampus" / "Buka rekrutmen tim". Label nav "Jelajahi campaign" dipertahankan dari design system (navigasi, bukan CTA). | `Landing.tsx` |
| 18 | Selesai | Landing dua kolom dengan daftar campaign asli dari API (role + titik slot), ditambah penjelasan data profil yang dilihat creator. | `Landing.tsx` |
| 19 | Selesai | Toggle tema terang/gelap. Default mengikuti sistem dan pilihan disimpan. Skrip di `<head>` mencegah kedipan. | Browser: gelap → reload tetap gelap → terang |

## Bug yang ditemukan saat click-through dan sudah diperbaiki

- Jelajahi: perubahan filter beruntun membaca query dari render sebelumnya, sehingga setelah "Hapus filter" lalu memilih skill, filter lama kembali. Sekarang dibaca dari `window.location`.
- Header mobile: tombol "Buat campaign" tidak tersembunyi di bawah 640px (urutan `hidden` vs `inline-flex`) dan terlipat dua baris.

## Click-through (Chrome, 1440px dan 375px)

Tamu: landing memuat campaign asli → CTA ke /campaigns → chip tipe, segmented mode, hapus filter, select skill (3 kartu), cari tanpa hasil → empty state → reset → toggle tema 2 arah + bertahan setelah reload → cursor dan fokus → "Lihat role" ke detail → 404 → footer.
Applicant (Nadia): tombol akun demo → login → skill milik sendiri ditandai (5) → tambah/hapus skill custom → centang hari + simpan availability → `/skills` gagal di profil dan Jelajahi + retry → profil publik tanpa email → keluar.
Creator (Raka): fokus baris Campaign saya → buat campaign + skill role → simpan draft → publikasikan.
Mobile 375px: tanpa overflow dan tanpa target <44px di `/`, `/campaigns`, `/login`, `/profile/edit`, `/campaigns/new`, `/me/campaigns`, `/campaigns/1`, `/users/1`; drawer buka, Escape menutup, link drawer menutup drawer.
Data uji dari skrip sudah dihapus dari database dev.

## Delivery Gate

- Hard Gate: PASS. Tanpa em dash, tanpa overflow mobile, tanpa statistik/testimoni karangan, aset brand dari design system pemilik, semua nav menuju route yang ada, kontras lolos, semua kontrol berfungsi, ada state loading/kosong/error, keyboard + fokus terlihat, toggle tema berfungsi di dua mode, sudah di-build dan diklik, tanpa klaim palsu (badge "terverifikasi" dari prototype sengaja tidak dipakai), arahan ada, R-39 lolos, tanpa media tanpa dimensi.
- Purpose-Gate: PASS. Ikon, panah, badge, satu shadow, dan transisi punya alasan tertulis di DESIGN.md.
- Liveliness: PASS. Dial dinyatakan; fokus per layar (judul + daftar/form); aksen tunggal; motif titik slot.
- Craftsmanship: PASS. Catatan: skor kecocokan belum tampil karena dibangun di Fase 3.

Di luar audit: `npm audit` melaporkan 5 kerentanan high pada dependensi dev (vite/picomatch/tinyglobby). Ini sudah ada sebelumnya dan tidak disentuh.
