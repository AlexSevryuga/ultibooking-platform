# 🚀 UltiBooking Platform

Современная платформа для бронирования недвижимости с AI рекомендациями, криптоплатежами и PWA функциональностью.

## ✨ Особенности

- 🏠 **Бронирование недвижимости** - Поиск и бронирование отелей, квартир, домов
- 🤖 **AI рекомендации** - Персонализированные предложения на основе предпочтений
- ₿ **Криптоплатежи** - Поддержка Bitcoin, Ethereum и других криптовалют
- 💳 **Stripe интеграция** - Безопасные онлайн платежи
- 📱 **PWA поддержка** - Установка как нативное приложение
- 🔔 **Real-time уведомления** - WebSocket уведомления
- 📊 **Аналитика** - Статистика и отчеты
- 🔐 **Аутентификация** - Безопасная регистрация и вход

## 🛠️ Технологии

### Frontend
- **React 18** - Современный UI фреймворк
- **Material-UI** - Компоненты и стилизация
- **Framer Motion** - Анимации и переходы
- **React Router** - Клиентская маршрутизация
- **Axios** - HTTP клиент

### Backend
- **Node.js** - Серверная среда
- **Express.js** - Web фреймворк
- **Socket.io** - Real-time коммуникация
- **Stripe** - Платежная система
- **JWT** - Аутентификация

### DevOps
- **Vercel** - Деплой и хостинг
- **GitHub** - Версионирование
- **Docker** - Контейнеризация

## 🚀 Быстрый старт

### Локальная разработка

1. **Клонирование репозитория**
```bash
git clone https://github.com/YOUR_USERNAME/ultibooking-platform.git
cd ultibooking-platform
```

2. **Установка зависимостей**
```bash
# Frontend
cd client
npm install

# Backend
cd ../server
npm install
```

3. **Запуск в режиме разработки**
```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend
cd client
npm start
```

4. **Открыть приложение**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5001
- Health Check: http://localhost:5001/health

### Деплой на Vercel

1. **Подготовка к деплою**
```bash
./deploy-github.sh
```

2. **Настройка на Vercel**
- Перейдите на [vercel.com](https://vercel.com)
- Подключите GitHub репозиторий
- Настройте переменные окружения
- Деплой автоматический при push

## 📁 Структура проекта

```
ultibooking-platform/
├── client/                     # React фронтенд
│   ├── public/                 # Статические файлы
│   ├── src/
│   │   ├── components/         # React компоненты
│   │   ├── pages/             # Страницы приложения
│   │   ├── hooks/             # Кастомные хуки
│   │   ├── services/          # API сервисы
│   │   └── utils/             # Утилиты
│   └── package.json
├── server/                     # Node.js бэкенд
│   ├── server-advanced.js      # Основной сервер
│   ├── server-vercel.js        # Production сервер
│   └── package.json
├── vercel.json                 # Конфигурация Vercel
├── deploy-github.sh           # Скрипт деплоя
└── README.md
```

## 🔧 API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### Недвижимость
- `GET /api/properties` - Список объектов
- `GET /api/properties/:id` - Детали объекта

### Бронирования
- `POST /api/bookings` - Создание бронирования
- `GET /api/bookings/user` - История бронирований

### Платежи
- `POST /api/payments/create-payment-intent` - Stripe платеж
- `POST /api/payments/crypto/create` - Криптоплатеж

### AI рекомендации
- `GET /api/ai/recommendations` - AI рекомендации

### Уведомления
- `GET /api/notifications` - Список уведомлений
- `PUT /api/notifications/:id/read` - Отметить как прочитанное

## 🔐 Переменные окружения

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5001/api
```

### Backend (.env)
```env
NODE_ENV=development
PORT=5001
STRIPE_SECRET_KEY=sk_test_your_key
JWT_SECRET=your-secret-key
```

## 📱 PWA функции

- ✅ **Установка** - Добавить на главный экран
- ✅ **Офлайн режим** - Работа без интернета
- ✅ **Push уведомления** - Real-time уведомления
- ✅ **Background sync** - Синхронизация данных

## 🤖 AI рекомендации

Система использует машинное обучение для:
- Персонализированных рекомендаций
- Анализа предпочтений пользователя
- Предсказания популярных направлений
- Оптимизации поиска

## ₿ Криптоплатежи

Поддерживаемые криптовалюты:
- Bitcoin (BTC)
- Ethereum (ETH)
- Litecoin (LTC)
- И другие

## 🧪 Тестирование

```bash
# Запуск тестов
npm test

# Проверка сервисов
./check-services.sh
```

## 📊 Мониторинг

- **Health Check**: `/health`
- **API статус**: Автоматический мониторинг
- **Логи**: Структурированное логирование
- **Метрики**: Performance monitoring

## 🔒 Безопасность

- ✅ HTTPS/SSL
- ✅ CORS настройки
- ✅ Rate limiting
- ✅ Input validation
- ✅ SQL injection protection
- ✅ XSS protection

## 🚀 Производительность

- **Lazy loading** - Загрузка по требованию
- **Code splitting** - Разделение кода
- **Caching** - Кэширование данных
- **CDN** - Content Delivery Network
- **Compression** - Сжатие данных

## 🤝 Вклад в проект

1. Fork репозитория
2. Создайте feature branch (`git checkout -b feature/amazing-feature`)
3. Commit изменения (`git commit -m 'Add amazing feature'`)
4. Push в branch (`git push origin feature/amazing-feature`)
5. Откройте Pull Request

## 📄 Лицензия

Этот проект лицензирован под MIT License - см. файл [LICENSE](LICENSE) для деталей.

## 📞 Поддержка

- **Email**: support@ultibooking.com
- **GitHub Issues**: [Создать issue](https://github.com/YOUR_USERNAME/ultibooking-platform/issues)
- **Документация**: [DEPLOYMENT.md](DEPLOYMENT.md)

## 🎯 Roadmap

- [ ] MongoDB интеграция
- [ ] Real-time чат
- [ ] Видео звонки
- [ ] Мобильное приложение
- [ ] Blockchain интеграция
- [ ] AI чат-бот
- [ ] Мультиязычность

---

**UltiBooking Platform** - Революция в путешествиях 🚀

Сделано с ❤️ для путешественников
