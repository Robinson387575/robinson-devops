FROM php:8.3-fpm

# Installer les extensions PHP
RUN docker-php-ext-install pdo pdo_mysql

# Copier les fichiers backend
COPY . /var/www/html/backend

# Permissions
RUN chown -R www-data:www-data /var/www/html/backend
RUN chmod -R 755 /var/www/html/backend

WORKDIR /var/www/html/backend

EXPOSE 9000
