#!/bin/sh
# Backup database PostgreSQL ke folder backups/ (di root proyek), simpan 14 hari terakhir.
# Jalankan dari root proyek di VPS:  sh deploy/backup.sh
# Otomatis tiap hari jam 02.00 (crontab -e):
#   0 2 * * * cd /opt/skillmatch && sh deploy/backup.sh >> backups/backup.log 2>&1
set -e
cd "$(dirname "$0")/.."

mkdir -p backups
FILE="backups/skillmatch-$(date +%Y%m%d-%H%M%S).sql.gz"

docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --no-privileges' | gzip > "$FILE"
echo "Backup tersimpan: $FILE"

find backups -name 'skillmatch-*.sql.gz' -mtime +14 -delete
