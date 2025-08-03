# 🚀 Деплой UltiBooking Platform на Vercel

## 📋 Предварительные требования

- GitHub аккаунт
- Vercel аккаунт (бесплатный)
- Node.js 18+ (для локальной разработки)

## 🔧 Способ 1: Деплой через Vercel Dashboard

### Шаг 1: Подготовка репозитория
1. Создайте репозиторий на GitHub
2. Загрузите код в репозиторий:
```bash
git init
git add .
git commit -m "Initial commit: UltiBooking Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ultibooking-platform.git
git push -u origin main
```

### Шаг 2: Деплой на Vercel
1. Перейдите на [vercel.com](https://vercel.com)
2. Войдите в аккаунт (через GitHub)
3. Нажмите "New Project"
4. Выберите ваш репозиторий `ultibooking-platform`
5. Настройте переменные окружения:
   ```
   NODE_ENV=production
   REACT_APP_API_URL=https://your-project.vercel.app/api
   STRIPE_SECRET_KEY=sk_test_your_stripe_key
   JWT_SECRET=your-super-secret-jwt-key
   ```
6. Нажмите "Deploy"

## 🔧 Способ 2: Деплой через Vercel CLI

### Установка Vercel CLI
```bash
# macOS (с Homebrew)
brew install vercel

# Или через npm (требует sudo)
sudo npm install -g vercel
```

### Деплой
```bash
# Авторизация
vercel login

# Деплой
vercel --prod
```

## 🌐 Структура проекта для Vercel

```
ultibooking-platform/
├── vercel.json              # Конфигурация Vercel
├── client/                  # React фронтенд
│   ├── package.json
│   └── src/
├── server/                  # Node.js бэкенд
│   ├── server-vercel.js     # Production сервер
│   └── package.json
└── README.md
```

## 🔧 Конфигурация Vercel (vercel.json)

```json
{
  "version": 2,
  "builds": [
    {
      "src": "client/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "build"
      }
    },
    {
      "src": "server/server-vercel.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/server/server-vercel.js"
    },
    {
      "src": "/(.*)",
      "dest": "/client/$1"
    }
  ]
}
```

## 🔐 Переменные окружения

### В Vercel Dashboard:
1. Перейдите в Settings → Environment Variables
2. Добавьте следующие переменные:

```
NODE_ENV=production
REACT_APP_API_URL=https://your-project.vercel.app/api
STRIPE_SECRET_KEY=sk_test_your_stripe_key
JWT_SECRET=your-super-secret-jwt-key
```

## 📊 Проверка деплоя

После деплоя проверьте:

### Frontend
- ✅ https://your-project.vercel.app
- ✅ Регистрация/вход
- ✅ AI рекомендации
- ✅ Криптоплатежи

### Backend API
- ✅ https://your-project.vercel.app/health
- ✅ https://your-project.vercel.app/api/properties
- ✅ https://your-project.vercel.app/api/ai/recommendations
- ✅ https://your-project.vercel.app/api/payments/crypto/create

## 🚀 Автоматический деплой

После настройки каждый push в main ветку будет автоматически деплоиться на Vercel.

## 🔧 Домены

### Автоматический домен
- https://your-project.vercel.app

### Кастомный домен
1. В Vercel Dashboard → Settings → Domains
2. Добавьте ваш домен
3. Настройте DNS записи

## 📱 PWA настройки

Приложение уже настроено как PWA:
- ✅ Service Worker
- ✅ Manifest
- ✅ Offline поддержка
- ✅ Push уведомления

## 🔒 Безопасность

- ✅ HTTPS автоматически
- ✅ CORS настроен
- ✅ Rate limiting
- ✅ Helmet security headers

## 📈 Мониторинг

Vercel предоставляет:
- ✅ Analytics
- ✅ Performance monitoring
- ✅ Error tracking
- ✅ Function logs

## 🆘 Troubleshooting

### Ошибка: "Module not found"
```bash
# Проверьте package.json в client/
npm install
npm run build
```

### Ошибка: "API not responding"
```bash
# Проверьте server-vercel.js
# Убедитесь что все зависимости установлены
```

### Ошибка: "CORS error"
```bash
# Проверьте CORS настройки в server-vercel.js
# Убедитесь что CLIENT_URL правильный
```

## 🎯 Следующие шаги

1. **База данных**: Подключите MongoDB Atlas
2. **Платежи**: Настройте реальные Stripe ключи
3. **Домен**: Добавьте кастомный домен
4. **Мониторинг**: Настройте Sentry для error tracking
5. **CI/CD**: Настройте GitHub Actions

## 📞 Поддержка

- Vercel Docs: https://vercel.com/docs
- Vercel Support: https://vercel.com/support
- GitHub Issues: https://github.com/YOUR_USERNAME/ultibooking-platform/issues 