#!/bin/bash

echo "🚀 Деплой UltiBooking Platform на Vercel..."
echo "=========================================="

# Проверяем, установлен ли Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI не установлен"
    echo "📦 Устанавливаем Vercel CLI..."
    npm install -g vercel
fi

# Проверяем, авторизованы ли мы в Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Авторизация в Vercel..."
    vercel login
fi

echo "📦 Подготовка к деплою..."

# Создаем .env файл для production
cat > .env.production << EOF
# Production Environment Variables
NODE_ENV=production
REACT_APP_API_URL=https://ultibooking-platform.vercel.app/api
REACT_APP_CLIENT_URL=https://ultibooking-platform.vercel.app

# Stripe Keys (замените на реальные)
STRIPE_PUBLISHABLE_KEY=pk_test_51O1234567890abcdefghijklmnopqrstuvwxyz
STRIPE_SECRET_KEY=sk_test_51O1234567890abcdefghijklmnopqrstuvwxyz

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here
EOF

echo "🔧 Настройка переменных окружения..."

# Устанавливаем переменные окружения в Vercel
vercel env add REACT_APP_API_URL production <<< "https://ultibooking-platform.vercel.app/api"
vercel env add NODE_ENV production <<< "production"
vercel env add STRIPE_SECRET_KEY production <<< "sk_test_51O1234567890abcdefghijklmnopqrstuvwxyz"

echo "🚀 Запуск деплоя..."

# Деплоим на Vercel
vercel --prod

echo ""
echo "✅ Деплой завершен!"
echo "🌐 Ваше приложение доступно по адресу:"
echo "   https://ultibooking-platform.vercel.app"
echo ""
echo "📊 Дополнительные ссылки:"
echo "   🔧 API: https://ultibooking-platform.vercel.app/api"
echo "   📊 Health: https://ultibooking-platform.vercel.app/health"
echo ""
echo "🔧 Для настройки домена:"
echo "   vercel domains add ultibooking.com"
echo ""
echo "📝 Следующие шаги:"
echo "   1. Настройте реальные Stripe ключи в Vercel Dashboard"
echo "   2. Добавьте MongoDB Atlas для базы данных"
echo "   3. Настройте кастомный домен"
echo "   4. Настройте мониторинг и аналитику" 