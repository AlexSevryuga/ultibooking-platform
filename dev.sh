#!/bin/bash

# UltiBooking Platform - Development Mode
# Hot reload для разработки

set -e

echo "🚀 Запуск UltiBooking Platform в режиме разработки..."

# Цвета для вывода
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Остановка продакшн контейнеров
log_info "Останавливаем продакшн контейнеры..."
docker-compose down --remove-orphans || true

# Запуск в режиме разработки
log_info "Запускаем в режиме разработки с hot reload..."
docker-compose -f docker-compose.dev.yml up --build

log_success "🎉 Режим разработки запущен!"
log_info "Изменения в коде будут автоматически перезагружаться"
log_info "Для остановки: Ctrl+C" 