FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --prefer-dist --no-interaction --no-progress
COPY . .
RUN composer dump-autoload --optimize

FROM php:8.2-cli
WORKDIR /app
COPY --from=vendor /app /app
EXPOSE 8000
CMD php artisan key:generate && php artisan migrate --force && php artisan serve --host=0.0.0.0 --port=8000

