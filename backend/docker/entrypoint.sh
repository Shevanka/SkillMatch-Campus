#!/bin/sh
# Startup container produksi: port, APP_KEY, cache config, migrasi, data demo, lalu Apache.
set -e
cd /var/www/html

# Port Apache dari env PORT (docker-compose memakai 8080).
PORT="${PORT:-8080}"
sed -i "s/^Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# APP_KEY boleh ditulis dengan atau tanpa prefix "base64:"; Laravel butuh prefix itu.
case "${APP_KEY}" in
  "") echo "APP_KEY belum diisi." >&2; exit 1 ;;
  base64:*) ;;
  *) export APP_KEY="base64:${APP_KEY}" ;;
esac

# Cache dibuat saat start (bukan saat build) agar memakai env produksi yang sebenarnya.
php artisan config:cache
php artisan route:cache
php artisan view:cache

php artisan migrate --force

if [ "${SEED_DEMO_DATA:-true}" = "true" ]; then
  php artisan app:seed-demo-if-empty
fi

chown -R www-data:www-data storage bootstrap/cache
exec apache2-foreground
