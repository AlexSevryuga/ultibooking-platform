#!/bin/bash

# UltiBooking Platform - Production Deployment Script
# Автор: UltiBooking Team
# Версия: 1.0.0

set -e

echo "🚀 Начинаем деплой UltiBooking Platform..."

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Функции для логирования
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Проверка зависимостей
check_dependencies() {
    log_info "Проверяем зависимости..."
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker не установлен. Установите Docker и попробуйте снова."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose не установлен. Установите Docker Compose и попробуйте снова."
        exit 1
    fi
    
    log_success "Все зависимости установлены"
}

# Остановка существующих контейнеров
stop_containers() {
    log_info "Останавливаем существующие контейнеры..."
    docker-compose down --remove-orphans || true
    log_success "Контейнеры остановлены"
}

# Сборка образов
build_images() {
    log_info "Собираем Docker образы..."
    docker-compose build --no-cache
    log_success "Образы собраны"
}

# Запуск сервисов
start_services() {
    log_info "Запускаем сервисы..."
    docker-compose up -d
    
    # Ждем запуска базы данных
    log_info "Ждем запуска базы данных..."
    sleep 30
    
    log_success "Сервисы запущены"
}

# Проверка здоровья сервисов
health_check() {
    log_info "Проверяем здоровье сервисов..."
    
    # Проверяем API Gateway
    if curl -f http://localhost:8000/health > /dev/null 2>&1; then
        log_success "API Gateway работает"
    else
        log_warning "API Gateway не отвечает"
    fi
    
    # Проверяем MongoDB
    if docker-compose exec -T mongodb mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1; then
        log_success "MongoDB работает"
    else
        log_warning "MongoDB не отвечает"
    fi
    
    # Проверяем Redis
    if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
        log_success "Redis работает"
    else
        log_warning "Redis не отвечает"
    fi
}

# Настройка SSL (если нужно)
setup_ssl() {
    if [ "$1" = "--ssl" ]; then
        log_info "Настраиваем SSL сертификаты..."
        # Здесь можно добавить логику для Let's Encrypt или других сертификатов
        log_warning "SSL настройка требует дополнительной конфигурации"
    fi
}

# Основная функция
main() {
    log_info "UltiBooking Platform - Production Deployment"
    log_info "Версия: 1.0.0"
    log_info "Дата: $(date)"
    
    check_dependencies
    stop_containers
    build_images
    start_services
    health_check
    setup_ssl "$1"
    
    log_success "🎉 Деплой завершен успешно!"
    log_info "Доступные сервисы:"
    log_info "  - Frontend: http://localhost:3000"
    log_info "  - API Gateway: http://localhost:8000"
    log_info "  - MongoDB: localhost:27017"
    log_info "  - Redis: localhost:6379"
    
    log_info "Для просмотра логов используйте: docker-compose logs -f"
    log_info "Для остановки: docker-compose down"
}

# Запуск скрипта
main "$@" 