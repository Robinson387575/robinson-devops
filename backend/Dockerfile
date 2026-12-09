FROM php:8.3-fpm-alpine

# Installer les extensions PHP nécessaires et OPcache pour la performance
RUN docker-php-ext-install pdo pdo_mysql opcache

# Configuration OPcache pour la production
RUN { \
    echo 'opcache.memory_consumption=128'; \
    echo 'opcache.interned_strings_buffer=8'; \
    echo 'opcache.max_accelerated_files=4000'; \
    echo 'opcache.revalidate_freq=0'; \
    echo 'opcache.validate_timestamps=0'; \
    echo 'opcache.enable_cli=1'; \
} > /usr/local/etc/php/conf.d/opcache-recommended.ini

WORKDIR /var/www/html/backend

# Copier les fichiers backend avec les bons droits
COPY --chown=www-data:www-data . /var/www/html/backend
RUN chmod -R 755 /var/www/html/backend

USER www-data

EXPOSE 9000
