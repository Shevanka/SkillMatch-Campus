# SkillMatch Campus: Backend API

REST API Laravel 13 (PHP 8.5) + PostgreSQL untuk SkillMatch Campus. Autentikasi memakai Laravel Sanctum (Bearer token).

Panduan setup, akun demo, dan cara menjalankan test ada di [README utama](../README.md). Kontrak endpoint dan rumus skor ada di [`docs/api.md`](../docs/api.md).

## Bagian penting

| Lokasi | Isi |
|---|---|
| `app/Services/MatchScoringService.php` | Rumus skor kecocokan 0–100 (6 komponen) beserta alasannya |
| `app/Services/ApplicationService.php` | Melamar dan menarik lamaran |
| `app/Services/ReviewService.php` | Tandai ditinjau, terima, tolak (transaksi + row lock agar kuota aman) |
| `app/Services/CampaignService.php` | Campaign, role, dan workspace tim |
| `database/migrations/` | Skema PostgreSQL (ENUM, CHECK, FK cascade, UNIQUE) |
| `database/seeders/` | Data demo sintetis |
| `tests/` | 93 test PHPUnit, termasuk uji race condition |

## Perintah singkat

```bash
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve --host=127.0.0.1 --port=8000
php artisan test
```
