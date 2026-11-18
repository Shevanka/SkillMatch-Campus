# Image produksi API SkillMatch Campus (Laravel + Apache + PHP 8.5).
# Dipakai oleh docker-compose.yml di root repo (service "api"); bisa juga jalan di host Docker lain.
FROM php:8.5-apache

# OPcache sudah bawaan PHP 8.5, jadi tidak ikut dipasang di sini (setelannya tetap di docker/php.ini).
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev libicu-dev libzip-dev unzip \
    && docker-php-ext-install pdo_pgsql intl zip \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Apache melayani folder public/ dan mengizinkan .htaccess Laravel
# (rewrite ke index.php dan meneruskan header Authorization untuk Bearer token).
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && printf '<Directory ${APACHE_DOCUMENT_ROOT}>\n    AllowOverride All\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/laravel.conf \
    && a2enconf laravel

COPY docker/php.ini /usr/local/etc/php/conf.d/zz-skillmatch.ini

WORKDIR /var/www/html

# Dependensi dulu agar layer ini ter-cache selama composer.lock tidak berubah.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts --no-autoloader

COPY . .
RUN composer dump-autoload --no-dev --optimize \
    && php artisan package:discover --ansi \
    && chown -R www-data:www-data storage bootstrap/cache

COPY docker/entrypoint.sh /usr/local/bin/entrypoint
RUN chmod +x /usr/local/bin/entrypoint

EXPOSE 8080
CMD ["entrypoint"]
