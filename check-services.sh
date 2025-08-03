#!/bin/bash

echo "🔍 Проверка сервисов UltiBooking Platform..."
echo "=========================================="

# Проверка фронтенда
echo "1️⃣ Проверяем фронтенд (порт 3000)..."
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Фронтенд работает: http://localhost:3000"
else
    echo "❌ Фронтенд не отвечает"
fi

# Проверка бэкенда
echo ""
echo "2️⃣ Проверяем бэкенд (порт 5001)..."
if curl -s http://localhost:5001/health > /dev/null; then
    echo "✅ Бэкенд работает: http://localhost:5001"
    echo "📊 Health Check:"
    curl -s http://localhost:5001/health | jq .
else
    echo "❌ Бэкенд не отвечает"
fi

# Проверка API endpoints
echo ""
echo "3️⃣ Проверяем API endpoints..."

# Properties API
echo "   📍 Properties API..."
if curl -s http://localhost:5001/api/properties > /dev/null; then
    PROP_COUNT=$(curl -s http://localhost:5001/api/properties | jq '.data.properties | length')
    echo "   ✅ Properties API работает ($PROP_COUNT объектов)"
else
    echo "   ❌ Properties API не отвечает"
fi

# Notifications API
echo "   🔔 Notifications API..."
if curl -s http://localhost:5001/api/notifications > /dev/null; then
    NOTIF_COUNT=$(curl -s http://localhost:5001/api/notifications | jq '.data | length')
    echo "   ✅ Notifications API работает ($NOTIF_COUNT уведомлений)"
else
    echo "   ❌ Notifications API не отвечает"
fi

# Auth API
echo "   🔐 Auth API..."
if curl -s -X POST http://localhost:5001/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"test123"}' > /dev/null; then
    echo "   ✅ Auth API работает"
else
    echo "   ❌ Auth API не отвечает"
fi

# AI Recommendations API
echo "   🤖 AI Recommendations API..."
if curl -s http://localhost:5001/api/ai/recommendations > /dev/null; then
    AI_COUNT=$(curl -s http://localhost:5001/api/ai/recommendations | jq '.data | length')
    echo "   ✅ AI Recommendations API работает ($AI_COUNT рекомендаций)"
else
    echo "   ❌ AI Recommendations API не отвечает"
fi

# Crypto Payments API
echo "   ₿ Crypto Payments API..."
if curl -s -X POST http://localhost:5001/api/payments/crypto/create -H "Content-Type: application/json" -d '{"amount": 10000, "currency": "BTC", "bookingId": "1"}' > /dev/null; then
    echo "   ✅ Crypto Payments API работает"
else
    echo "   ❌ Crypto Payments API не отвечает"
fi

echo ""
echo "🎯 Тестовые данные:"
echo "   👤 Пользователь: test@example.com / test123"
echo "   🏨 Объекты: $PROP_COUNT"
echo "   🔔 Уведомления: $NOTIF_COUNT"

echo ""
echo "🌐 Ссылки:"
echo "   📱 Фронтенд: http://localhost:3000"
echo "   🔧 API: http://localhost:5001"
echo "   📊 Health: http://localhost:5001/health"

echo ""
echo "✨ Проверка завершена!" 