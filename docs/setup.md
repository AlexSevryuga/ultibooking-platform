# 🚀 Руководство по установке UltiBooking Platform MVP 2025

Комплексное руководство по развертыванию самой инновационной платформы онлайн-бронирования, превосходящей Booking.com, Airbnb и Hopper.

## 📋 Содержание

1. [Требования к системе](#требования-к-системе)
2. [Быстрый старт](#быстрый-старт)
3. [Детальная установка](#детальная-установка)
4. [Конфигурация сервисов](#конфигурация-сервисов)
5. [Развертывание в продакшене](#развертывание-в-продакшене)
6. [Мониторинг и логирование](#мониторинг-и-логирование)
7. [Устранение неполадок](#устранение-неполадок)

## 🖥️ Требования к системе

### Минимальные требования
- **OS**: macOS 10.15+, Ubuntu 18.04+, Windows 10+
- **Node.js**: 18.0.0+
- **npm**: 9.0.0+
- **RAM**: 8GB
- **Диск**: 10GB свободного места
- **Docker**: 24.0+ (опционально)

### Рекомендуемые требования
- **OS**: macOS 13+, Ubuntu 22.04+
- **Node.js**: 20.0.0+
- **npm**: 10.0.0+
- **RAM**: 16GB
- **Диск**: 50GB SSD
- **Docker**: 24.0+ с Docker Compose v2

### Внешние сервисы
- **MongoDB**: 7.0+ (локально или MongoDB Atlas)
- **Redis**: 7.2+ (для кэширования и сессий)
- **API ключи**:
  - Google Maps API
  - Stripe (тест и продакшен)
  - OpenAI API (для AI рекомендаций)
  - Infura (для блокчейн интеграции)

## ⚡ Быстрый старт

### 1. Клонирование репозитория
```bash
git clone https://github.com/yourusername/ultibooking-platform
cd ultibooking-platform
```

### 2. Установка зависимостей
```bash
# Установка всех зависимостей (фронтенд + все микросервисы)
npm run install:all
```

### 3. Настройка переменных окружения
```bash
# Копируем примеры конфигураций
cp .env.example .env
cp client/.env.example client/.env.local

# Настраиваем основные переменные
nano .env
```

### 4. Запуск в режиме разработки
```bash
# С Docker (рекомендуется)
docker-compose up -d

# Или без Docker
npm run dev
```

### 5. Открыть в браузере
- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8000
- **Admin Panel**: http://localhost:3000/admin

## 🔧 Детальная установка

### Шаг 1: Подготовка окружения

#### macOS
```bash
# Установка Homebrew (если не установлен)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Установка Node.js и MongoDB
brew install node mongodb-community redis

# Запуск сервисов
brew services start mongodb-community
brew services start redis
```

#### Ubuntu/Debian
```bash
# Обновление системы
sudo apt update && sudo apt upgrade -y

# Установка Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Установка MongoDB
curl -fsSL https://pgp.mongodb.com/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org redis-server

# Запуск сервисов
sudo systemctl start mongod redis-server
sudo systemctl enable mongod redis-server
```

#### Windows
```powershell
# Установка через Chocolatey
choco install nodejs mongodb redis-64

# Или скачать с официальных сайтов:
# Node.js: https://nodejs.org
# MongoDB: https://www.mongodb.com/try/download/community
# Redis: https://redis.io/download
```

### Шаг 2: Настройка баз данных

#### MongoDB
```bash
# Подключение к MongoDB
mongosh

# Создание базы данных и пользователя
use ultibooking
db.createUser({
  user: "ultibooking_user",
  pwd: "secure_password_123",
  roles: [
    { role: "readWrite", db: "ultibooking" },
    { role: "dbAdmin", db: "ultibooking" }
  ]
})

# Создание индексов для оптимизации
db.properties.createIndex({ "location.coordinates": "2dsphere" })
db.properties.createIndex({ "type": 1, "location.address.city": 1 })
db.users.createIndex({ "email": 1 }, { unique: true })
db.bookings.createIndex({ "userId": 1, "dates.checkIn": -1 })

exit
```

#### Redis
```bash
# Тест подключения к Redis
redis-cli ping
# Ответ: PONG

# Настройка базовой конфигурации
redis-cli config set maxmemory 512mb
redis-cli config set maxmemory-policy allkeys-lru
```

### Шаг 3: Конфигурация переменных окружения

#### Главный .env файл
```bash
# Основные настройки
NODE_ENV=development
PORT=8000

# База данных
MONGODB_URI=mongodb://ultibooking_user:secure_password_123@localhost:27017/ultibooking
REDIS_URL=redis://localhost:6379

# Безопасность
JWT_SECRET=your-super-secure-jwt-secret-key-min-32-chars
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12

# API ключи
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
OPENAI_API_KEY=sk-your_openai_api_key

# Блокчейн
WEB3_PROVIDER_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
BLOCKCHAIN_NETWORK=ethereum

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# S3 для файлов
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_S3_BUCKET=ultibooking-uploads
AWS_S3_REGION=us-east-1

# Мониторинг
SENTRY_DSN=your_sentry_dsn
GOOGLE_ANALYTICS_ID=GA_MEASUREMENT_ID
```

#### Client .env.local
```bash
# API endpoints
REACT_APP_API_GATEWAY_URL=http://localhost:8000
REACT_APP_WEBSOCKET_URL=ws://localhost:8000

# Публичные ключи
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Аналитика
REACT_APP_GOOGLE_ANALYTICS_ID=GA_MEASUREMENT_ID
REACT_APP_SENTRY_DSN=your_sentry_dsn

# PWA
REACT_APP_VAPID_PUBLIC_KEY=your_vapid_public_key
```

### Шаг 4: Сборка и запуск сервисов

#### Запуск отдельных сервисов
```bash
# API Gateway
cd services/api-gateway
npm install
npm run dev

# Auth Service
cd ../auth-service
npm install
npm run dev

# Booking Service
cd ../booking-service
npm install
npm run dev

# Recommendation Service (AI)
cd ../recommendation-service
npm install
# Требует установки TensorFlow.js зависимостей
npm install @tensorflow/tfjs-node
npm run dev

# Payment Service
cd ../payment-service
npm install
npm run dev

# Review Service (Blockchain)
cd ../review-service
npm install
npm run dev

# React Client
cd ../../client
npm install
npm start
```

#### Или запуск всего через корневой скрипт
```bash
# Из корневой папки
npm run dev
```

## 🐳 Docker развертывание

### Запуск через Docker Compose
```bash
# Сборка всех контейнеров
docker-compose build

# Запуск в фоновом режиме
docker-compose up -d

# Просмотр логов
docker-compose logs -f

# Остановка
docker-compose down
```

### Отдельные Docker команды
```bash
# Сборка конкретного сервиса
docker build -t ultibooking/client ./client
docker build -t ultibooking/api-gateway ./services/api-gateway

# Запуск с переменными окружения
docker run -d --name ultibooking-client \
  -p 3000:3000 \
  --env-file client/.env.local \
  ultibooking/client
```

## 🌐 Развертывание в продакшене

### 1. Подготовка сервера

#### VPS/Dedicated Server
```bash
# Обновление системы
sudo apt update && sudo apt upgrade -y

# Установка Docker и Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Установка Nginx для reverse proxy
sudo apt install nginx certbot python3-certbot-nginx

# Настройка firewall
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

#### Nginx конфигурация
```nginx
# /etc/nginx/sites-available/ultibooking.com
server {
    listen 80;
    server_name ultibooking.com www.ultibooking.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ultibooking.com www.ultibooking.com;

    ssl_certificate /etc/letsencrypt/live/ultibooking.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ultibooking.com/privkey.pem;

    # React Client
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # API Gateway
    location /api/ {
        proxy_pass http://localhost:8000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket для real-time
    location /socket.io/ {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Кэширование статических файлов
    location /static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip сжатие
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
}
```

### 2. SSL сертификат
```bash
# Получение SSL сертификата от Let's Encrypt
sudo certbot --nginx -d ultibooking.com -d www.ultibooking.com

# Автоматическое обновление
sudo crontab -e
# Добавить: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 3. Продакшен Docker Compose
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  mongodb:
    image: mongo:7.0
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USERNAME}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}
    volumes:
      - mongodb_data:/data/db
    networks:
      - app-network

  redis:
    image: redis:7.2-alpine
    restart: always
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - app-network

  api-gateway:
    build: ./services/api-gateway
    restart: always
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://${MONGO_ROOT_USERNAME}:${MONGO_ROOT_PASSWORD}@mongodb:27017/ultibooking?authSource=admin
      - REDIS_URL=redis://:${REDIS_PASSWORD}@redis:6379
    depends_on:
      - mongodb
      - redis
    networks:
      - app-network

  client:
    build: 
      context: ./client
      dockerfile: Dockerfile.prod
    restart: always
    ports:
      - "3000:80"
    networks:
      - app-network

volumes:
  mongodb_data:
  redis_data:

networks:
  app-network:
    driver: bridge
```

### 4. Запуск в продакшене
```bash
# Сборка для продакшена
docker-compose -f docker-compose.prod.yml build

# Запуск
docker-compose -f docker-compose.prod.yml up -d

# Проверка статуса
docker-compose -f docker-compose.prod.yml ps
```

## 📊 Мониторинг и логирование

### 1. Система логирования
```bash
# Просмотр логов Docker
docker-compose logs -f api-gateway
docker-compose logs -f client

# Настройка ротации логов
sudo nano /etc/logrotate.d/ultibooking
```

### 2. Мониторинг с Prometheus + Grafana
```yaml
# Добавить в docker-compose.yml
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin123
    volumes:
      - grafana_data:/var/lib/grafana
```

### 3. Уведомления об ошибках
```javascript
// Интеграция с Sentry
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: process.env.REACT_APP_SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

## 🔧 Устранение неполадок

### Частые проблемы

#### 1. MongoDB не запускается
```bash
# Проверка статуса
sudo systemctl status mongod

# Проверка логов
sudo journalctl -u mongod

# Исправление прав доступа
sudo chown -R mongodb:mongodb /var/lib/mongodb
sudo chown mongodb:mongodb /tmp/mongodb-27017.sock
```

#### 2. Порты заняты
```bash
# Поиск процессов на портах
sudo lsof -i :3000
sudo lsof -i :8000

# Завершение процессов
sudo kill -9 <PID>
```

#### 3. Проблемы с npm
```bash
# Очистка кэша npm
npm cache clean --force

# Удаление node_modules и переустановка
rm -rf node_modules package-lock.json
npm install
```

#### 4. Docker проблемы
```bash
# Очистка Docker
docker system prune -a

# Пересборка без кэша
docker-compose build --no-cache

# Проверка логов контейнера
docker logs <container_name>
```

### Полезные команды

#### Проверка здоровья системы
```bash
# Проверка всех сервисов
curl http://localhost:8000/health
curl http://localhost:3000

# Проверка API endpoints
curl http://localhost:8000/api/services
curl http://localhost:8000/metrics

# Проверка WebSocket
wscat -c ws://localhost:8000
```

#### Управление базой данных
```bash
# Создание бэкапа MongoDB
mongodump --uri="mongodb://user:pass@localhost:27017/ultibooking" --out backup/

# Восстановление
mongorestore --uri="mongodb://user:pass@localhost:27017/ultibooking" backup/ultibooking/

# Экспорт коллекции
mongoexport --uri="mongodb://user:pass@localhost:27017/ultibooking" --collection=properties --out=properties.json
```

## 🚀 Оптимизация производительности

### Frontend оптимизации
```bash
# Анализ bundle size
npm run analyze

# Оптимизация изображений
npm install -g imagemin-cli
imagemin public/images/* --out-dir=public/images/optimized

# Включение Service Worker
# Уже настроен в src/utils/serviceWorker.js
```

### Backend оптимизации
```bash
# PM2 для production
npm install -g pm2

# Запуск с PM2
pm2 start ecosystem.config.js

# Мониторинг
pm2 monit
```

### Database оптимизации
```javascript
// Добавление индексов в MongoDB
db.properties.createIndex({ 
  "title": "text", 
  "description": "text" 
}, { 
  weights: { title: 10, description: 5 } 
})

// Redis кэширование
redis-cli config set maxmemory 1gb
redis-cli config set maxmemory-policy allkeys-lru
```

## 📞 Поддержка

### Документация
- **API документация**: http://localhost:8000/docs
- **Component Storybook**: http://localhost:6006
- **Database схема**: `/docs/database-schema.md`

### Контакты
- **Email**: support@ultibooking.com
- **GitHub Issues**: https://github.com/ultibooking/platform/issues
- **Telegram**: @ultibooking_support

### Коммьюнити
- **Discord**: https://discord.gg/ultibooking
- **Stack Overflow**: Тег `ultibooking`

---

**UltiBooking Platform © 2025** - Революция в мире путешествий! 🌍✈️🏨

*Если у вас остались вопросы, создайте issue в GitHub репозитории или обратитесь в техподдержку.*
