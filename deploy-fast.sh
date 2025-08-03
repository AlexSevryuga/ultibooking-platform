#!/bin/bash

# Быстрый деплой только измененных сервисов
# Использование: ./deploy-fast.sh [service-name]

set -e

SERVICE=$1

if [ -z "$SERVICE" ]; then
    echo "🚀 Быстрый деплой всех сервисов..."
    docker-compose up -d --build
else
    echo "🚀 Быстрый деплой сервиса: $SERVICE"
    docker-compose up -d --build $SERVICE
fi

echo "✅ Деплой завершен!" 