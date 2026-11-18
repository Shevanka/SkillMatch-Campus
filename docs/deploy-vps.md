# Deploy ke VPS

Semua bagian aplikasi berjalan di satu VPS lewat Docker Compose:

```
Internet ─► Caddy (port 80/443, HTTPS otomatis)
              ├─ /api/*, /up ─► Laravel API (container "api", port internal 8080)
              │                    └─► PostgreSQL (container "db", tidak dibuka ke internet)
              └─ selain itu  ─► frontend React (file statis, fallback ke index.html)
```

Frontend dan API ada di domain yang sama, jadi tidak perlu CORS dan tidak perlu `VITE_API_BASE_URL`.

| File | Isi |
|---|---|
| `docker-compose.yml` | Tiga service: `db`, `api`, `web` |
| `backend/Dockerfile`, `backend/docker/` | Image Laravel (PHP 8.5 + Apache). Saat start: cache config, migrasi, dan isi data demo bila database kosong |
| `deploy/web.Dockerfile`, `deploy/Caddyfile` | Build frontend, lalu disajikan Caddy dengan HTTPS dan reverse proxy |
| `.env.production.example` | Contoh variabel rahasia; disalin menjadi `.env` di VPS |
| `deploy/backup.sh` | Backup database harian |

## 1. Siapkan VPS dan domain

**Spesifikasi minimum:** 1 vCPU, **2 GB RAM**, 20 GB disk, **Ubuntu 24.04**. Build image butuh memori; VM dengan RAM 1 GB **wajib** diberi swap 2 GB (lihat bagian Azure di bawah).

### Opsi: Azure for Students

Azure for Students mencakup 750 jam/bulan VM **B2ats v2** (2 vCPU AMD, 1 GiB RAM), cukup untuk satu VM menyala 24 jam. Ukuran B1s sedang ditarik di banyak region. Biaya di luar jatah gratis (mis. IP publik) dipotong dari kredit student. Cek ketentuan terbaru di https://azure.microsoft.com/free/students.

1. **Pasang alarm budget dulu**, agar kredit tidak habis tanpa disadari. Di Azure Portal buka **Cost Management → Budgets → Add**, isi misalnya $10/bulan dengan peringatan email di 50% dan 90%.
2. **Buat VM:** buka **Virtual machines → Create → Azure virtual machine**, lalu isi:
   - **Region:** Southeast Asia (Singapore). Kalau ukuran B2ats v2 tidak tersedia, coba region lain.
   - **Image:** Ubuntu Server 24.04 LTS, **x64**.
   - **Size:** `Standard_B2ats_v2`. Kalau tidak ada, `Standard_B2pts_v2` (ARM) juga bisa, karena semua image Docker proyek ini tersedia untuk ARM.
   - **Authentication type:** SSH public key, username `deploy`.
   - **Inbound ports:** SSH (22) saja dulu.
   - **Tab Disks:** OS disk **Standard SSD**, ukuran 30–64 GiB.
3. Setelah VM jadi, buka **Networking → Network settings → Create port rule → Inbound**:
   - Izinkan **80** dan **443** (TCP), lalu **443** (UDP) dari *Any*.
   - Untuk aturan **SSH (22)**, ganti *Source* ke **My IP address** supaya hanya komputer Anda yang bisa SSH.
4. **Domain gratis:** buka **Overview → DNS name → Configure**, isi label, mis. `skillmatch-campus`. Hasilnya `skillmatch-campus.southeastasia.cloudapp.azure.com`, dan alamat ini bisa langsung dipakai sebagai `DOMAIN` (Caddy tetap memberi HTTPS). Agar alamatnya tidak berubah saat VM dimatikan dan dinyalakan, set IP publik ke **Static**.
5. **Tambahkan swap 2 GB** setelah login SSH (wajib untuk RAM 1 GiB):

   ```bash
   sudo fallocate -l 2G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
   free -h   # baris Swap harus 2.0Gi
   ```

Di Azure, pengguna `deploy` dan SSH key sudah dibuat di langkah 2. Pada langkah 2 di bawah, bagian `adduser` bisa dilewati; firewall `ufw` tetap disarankan sebagai lapisan kedua di samping Network Security Group Azure.

### Domain sendiri (opsional)

**Domain:** buat DNS **A record** yang mengarah ke IP VPS, misalnya `skillmatch.domainanda.com`. Kalau DNS-nya dikelola di Cloudflare:
- Pakai mode **DNS only (awan abu-abu)**, setidaknya saat pertama kali, supaya Caddy bisa mengambil sertifikat HTTPS sendiri.
- Kalau nanti proxy Cloudflare (awan oranye) dinyalakan, set **SSL/TLS → Full (strict)**. Perlu diketahui, IP yang dilihat aplikasi menjadi IP Cloudflare, sehingga rate limit login per IP berlaku per server Cloudflare, bukan per pengguna.

**Alamat www (opsional):** tambahkan **CNAME** `www` → domain utama, lalu isi `WWW_DOMAIN=www.domainanda.com` di `.env` dan jalankan `docker compose up -d --build web`. Pengunjung `www` dialihkan permanen ke domain utama. Isi `WWW_DOMAIN` hanya setelah CNAME-nya aktif, supaya Caddy tidak berulang kali gagal meminta sertifikat.

## 2. Amankan server

Login ke VPS sebagai root, lalu:

```bash
# Pengguna non-root untuk deploy
adduser deploy
usermod -aG sudo deploy
mkdir -p /home/deploy/.ssh && cp ~/.ssh/authorized_keys /home/deploy/.ssh/ && chown -R deploy:deploy /home/deploy/.ssh

# Update otomatis untuk patch keamanan
apt update && apt upgrade -y
apt install -y unattended-upgrades ufw
dpkg-reconfigure -plow unattended-upgrades

# Firewall: hanya SSH, HTTP, HTTPS
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw enable
```

Disarankan login SSH memakai key dan mematikan login password (`PasswordAuthentication no` di `/etc/ssh/sshd_config`, lalu `systemctl restart ssh`). Sebelum keluar dari sesi root, pastikan login sebagai `deploy` dengan key sudah berhasil.

Docker mengatur aturan firewall sendiri. Karena itu `docker-compose.yml` hanya membuka port 80 dan 443; database dan API sengaja tidak memakai `ports`.

## 3. Pasang Docker

Sebagai `deploy`:

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker deploy
# logout lalu login lagi agar grup docker aktif
docker compose version
```

## 4. Ambil kode dan isi rahasia

Repo ini private, jadi VPS perlu akses baca ke GitHub. Cara paling sederhana adalah **deploy key** khusus repo ini, hanya-baca:

```bash
ssh-keygen -t ed25519 -C "vps-skillmatch" -f ~/.ssh/skillmatch_deploy -N ""
cat ~/.ssh/skillmatch_deploy.pub
```

Tempel public key itu di GitHub: **repo → Settings → Deploy keys → Add deploy key**. Jangan centang "Allow write access". Lalu:

```bash
printf 'Host github.com\n  IdentityFile ~/.ssh/skillmatch_deploy\n' >> ~/.ssh/config
sudo mkdir -p /opt/skillmatch && sudo chown deploy:deploy /opt/skillmatch
git clone git@github.com:Shevanka/SkillMatch-Campus.git /opt/skillmatch
cd /opt/skillmatch

cp .env.production.example .env
chmod 600 .env
openssl rand -base64 32   # untuk APP_KEY (tambahkan awalan base64:)
openssl rand -base64 24   # untuk DB_PASSWORD
nano .env                 # isi DOMAIN, ACME_EMAIL, APP_KEY, DB_PASSWORD
```

Simpan salinan `APP_KEY` dan `DB_PASSWORD` di tempat aman, misalnya password manager. Kalau `APP_KEY` hilang, token login yang sedang aktif tidak bisa dipakai lagi.

## 5. Jalankan

```bash
docker compose up -d --build
docker compose logs -f api     # tunggu "Data demo berhasil diisi.", lalu Ctrl+C
docker compose ps              # ketiga service harus "running"; db "healthy"
```

Build pertama memakan beberapa menit. Setelah itu buka `https://DOMAIN-ANDA`; sertifikat HTTPS dibuat otomatis pada akses pertama.

**Cek cepat:**

```bash
curl -I https://DOMAIN-ANDA/up              # HTTP/2 200
curl https://DOMAIN-ANDA/api/skills         # JSON daftar skill
curl -I https://DOMAIN-ANDA/campaigns/1     # HTTP/2 200 (fallback SPA)
```

Lalu buka di browser, masuk dengan akun demo Nadia, buka Jelajahi, dan lihat skor kecocokan.

## 6. Update aplikasi

Setiap ada perubahan baru yang sudah di-push ke `main`, cukup jalankan satu perintah ini **dari laptop** (tidak perlu login SSH dulu):

```bash
ssh -i ~/.ssh/skillmatch_azure deploy@IP_VPS "cd /opt/skillmatch && git pull && docker compose up -d --build"
```

Ganti `~/.ssh/skillmatch_azure` dengan SSH key Anda dan `IP_VPS` dengan IP atau domain VPS.

Kalau sedang login di VPS, perintahnya:

```bash
cd /opt/skillmatch
git pull
docker compose up -d --build
```

Migrasi baru otomatis dijalankan saat container `api` start. Data demo tidak diisi ulang karena database sudah berisi.

## 7. Backup

```bash
sh deploy/backup.sh                   # backup manual ke backups/
crontab -e                            # otomatis tiap jam 02.00:
# 0 2 * * * cd /opt/skillmatch && sh deploy/backup.sh >> backups/backup.log 2>&1
```

Backup tersimpan di VPS yang sama. Sesekali salin ke tempat lain, misalnya dengan `scp` ke komputer Anda, supaya data selamat kalau VPS rusak.

Memulihkan backup:

```bash
gunzip -c backups/skillmatch-YYYYMMDD-HHMMSS.sql.gz | docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

## 8. Reset data demo

Perintah berikut **menghapus semua data**, termasuk akun yang dibuat juri, lalu mengisi ulang data demo:

```bash
docker compose exec api php artisan migrate:fresh --seed --force
```

## Pemecahan masalah

| Gejala | Cek |
|---|---|
| Browser: sertifikat tidak valid atau situs tidak bisa dibuka | `docker compose logs web`. Biasanya A record belum mengarah ke IP VPS, port 80/443 tertutup, atau proxy Cloudflare masih menyala saat sertifikat pertama dibuat |
| Halaman tampil tapi "Tidak dapat terhubung ke server" | `docker compose logs api`. Container API mungkin gagal start, misalnya `APP_KEY` kosong atau migrasi gagal |
| `api` terus restart | `docker compose logs api`; pastikan `db` berstatus healthy (`docker compose ps`) |
| Build gagal karena kehabisan memori | Tambah swap 2 GB, atau pakai VPS dengan RAM 2 GB |
| Login selalu "Terlalu banyak permintaan" | Rate limit login 5 per menit per email+IP; tunggu satu menit |
