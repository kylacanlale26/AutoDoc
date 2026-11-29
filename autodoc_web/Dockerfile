# Build Laravel's Vite assets.
FROM node:22-alpine AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Run Laravel with Apache and PostgreSQL support.
FROM php:8.2-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libcurl4-openssl-dev libicu-dev libonig-dev libpq-dev libxml2-dev libzip-dev unzip \
    && docker-php-ext-install -j"$(nproc)" bcmath curl dom intl mbstring pdo_pgsql xml zip \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
WORKDIR /var/www/html
COPY . .
COPY docker/php-upload.ini $PHP_INI_DIR/conf.d/99-upload.ini
COPY --from=frontend /app/public/build ./public/build
COPY docker/ports.conf /etc/apache2/ports.conf
COPY docker/apache-vhost.conf /etc/apache2/sites-available/000-default.conf

RUN mkdir -p bootstrap/cache \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
    && test -s public/build/manifest.json \
    && grep -q '"resources/images/icons/autodoc-logo.svg"' public/build/manifest.json \
    && grep -q '"resources/images/icons/dark-theme-toggle.svg"' public/build/manifest.json \
    && COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader \
    && chown -R www-data:www-data bootstrap/cache storage

ENV PORT=10000
EXPOSE 10000

# Apply any pending Laravel migrations before starting Apache.
CMD ["sh", "-c", "php artisan migrate --force && exec apache2-foreground"]
