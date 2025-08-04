# 🚀 Настройка API для UltiBooking

## 📋 Обзор

UltiBooking поддерживает интеграцию с множеством туристических API для предоставления реальных данных о:
- 🏨 Отелях и размещении
- ✈️ Авиабилетах
- 🎭 Экскурсиях и турах
- 🌱 Эко-туризме
- 💰 Платежах и криптовалютах
- 🗺️ Картах и геолокации
- 🌤️ Погоде

## 🎯 Рекомендуемые API для старта

### 1. **Amadeus API** (Бесплатный)
**Для чего**: Отели и авиабилеты
**Регистрация**: https://developers.amadeus.com/
**Лимиты**: 1000 запросов в месяц бесплатно
**Стоимость**: Бесплатно для старта

### 2. **OpenWeatherMap API** (Бесплатный)
**Для чего**: Прогноз погоды
**Регистрация**: https://openweathermap.org/api
**Лимиты**: 1000 запросов в день бесплатно
**Стоимость**: Бесплатно

### 3. **Google Maps API** (Бесплатный с лимитами)
**Для чего**: Карты и геолокация
**Регистрация**: https://developers.google.com/maps
**Лимиты**: $200 кредитов в месяц бесплатно
**Стоимость**: Платно после превышения лимита

### 4. **Coinbase Commerce API** (Бесплатный)
**Для чего**: Криптовалютные платежи
**Регистрация**: https://commerce.coinbase.com/
**Лимиты**: Без ограничений
**Стоимость**: Комиссия с транзакций

## 🔧 Пошаговая настройка

### Шаг 1: Клонирование проекта
```bash
git clone https://github.com/AlexSevryuga/ultibooking-platform.git
cd ultibooking-platform
```

### Шаг 2: Установка зависимостей
```bash
# Установка зависимостей сервера
cd server
npm install

# Установка зависимостей клиента
cd ../client
npm install
```

### Шаг 3: Настройка переменных окружения
```bash
# Копирование примера файла с переменными окружения
cd ../server
cp config/api-keys.env.example .env
```

### Шаг 4: Получение API ключей

#### Amadeus API
1. Перейдите на https://developers.amadeus.com/
2. Создайте аккаунт
3. Создайте новое приложение
4. Скопируйте API Key и API Secret
5. Добавьте в `.env`:
```env
AMADEUS_API_KEY=your_api_key_here
AMADEUS_API_SECRET=your_api_secret_here
```

#### OpenWeatherMap API
1. Перейдите на https://openweathermap.org/api
2. Зарегистрируйтесь
3. Получите API ключ
4. Добавьте в `.env`:
```env
OPENWEATHER_API_KEY=your_api_key_here
```

#### Google Maps API
1. Перейдите на https://developers.google.com/maps
2. Создайте проект
3. Включите Maps JavaScript API и Places API
4. Создайте API ключ
5. Добавьте в `.env`:
```env
GOOGLE_MAPS_API_KEY=your_api_key_here
```

#### Coinbase Commerce API
1. Перейдите на https://commerce.coinbase.com/
2. Создайте аккаунт
3. Создайте API ключ
4. Добавьте в `.env`:
```env
COINBASE_API_KEY=your_api_key_here
```

### Шаг 5: Запуск проекта
```bash
# Запуск сервера
cd server
npm start

# В новом терминале - запуск клиента
cd client
npm start
```

## 🌐 Доступные эндпоинты

После настройки API будут доступны следующие эндпоинты:

### Отели
- `GET /api/hotels/search` - поиск отелей
- `GET /api/hotels/:id` - детали отеля

### Авиабилеты
- `GET /api/flights/search` - поиск авиабилетов
- `GET /api/flights/:id` - детали рейса

### Экскурсии
- `GET /api/tours/search` - поиск экскурсий
- `GET /api/tours/:id` - детали экскурсии

### Погода
- `GET /api/weather/:city` - прогноз погоды

### Платежи
- `POST /api/payments/crypto` - создание крипто-платежа

## 🔍 Тестирование API

### Проверка Amadeus API
```bash
curl "http://localhost:5001/api/hotels/search?city=MOW&checkIn=2024-01-15&checkOut=2024-01-20"
```

### Проверка погоды
```bash
curl "http://localhost:5001/api/weather/Москва"
```

### Проверка авиабилетов
```bash
curl "http://localhost:5001/api/flights/search?from=MOW&to=LED&date=2024-01-15"
```

## 💡 Продвинутые API (для масштабирования)

### Booking.com API
- **Стоимость**: Платно, требуется партнерство
- **Функции**: Отели, бронирование
- **Регистрация**: https://www.booking.com/content/index.html

### Expedia API
- **Стоимость**: Платно
- **Функции**: Отели, авиабилеты, автомобили
- **Регистрация**: https://developer.expedia.com/

### Viator API
- **Стоимость**: Платно
- **Функции**: Экскурсии и туры
- **Регистрация**: https://developer.viator.com/

### Skyscanner API
- **Стоимость**: Бесплатно с лимитами
- **Функции**: Авиабилеты
- **Регистрация**: https://www.skyscanner.net/developers

## 🔐 Безопасность

### Хранение API ключей
- Никогда не коммитьте API ключи в Git
- Используйте переменные окружения
- В продакшене используйте секретные менеджеры

### Rate Limiting
- Настройте ограничения на количество запросов
- Используйте кэширование для уменьшения нагрузки
- Мониторьте использование API

### HTTPS
- Всегда используйте HTTPS в продакшене
- Настройте SSL сертификаты
- Используйте безопасные заголовки

## 📊 Мониторинг и аналитика

### Логирование
```javascript
// Включение детального логирования
LOG_LEVEL=debug
```

### Кэширование
```javascript
// Настройка времени жизни кэша
CACHE_TTL=300 // 5 минут
```

### Rate Limiting
```javascript
// Настройка ограничений запросов
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=60000 // 1 минута
```

## 🚨 Устранение неполадок

### Ошибка "API key not found"
- Проверьте правильность API ключа
- Убедитесь, что ключ активен
- Проверьте лимиты использования

### Ошибка "Rate limit exceeded"
- Увеличьте интервалы между запросами
- Используйте кэширование
- Рассмотрите возможность увеличения лимитов

### Ошибка "Network timeout"
- Проверьте интернет-соединение
- Увеличьте таймауты запросов
- Используйте retry логику

## 📈 Оптимизация производительности

### Кэширование
- Кэшируйте результаты API запросов
- Используйте Redis для распределенного кэша
- Настройте правильное время жизни кэша

### Пакетные запросы
- Объединяйте несколько запросов в один
- Используйте batch API где возможно
- Минимизируйте количество HTTP запросов

### Асинхронная обработка
- Используйте очереди для тяжелых операций
- Обрабатывайте запросы асинхронно
- Используйте worker процессы

## 🎯 Следующие шаги

1. **Начните с бесплатных API** (Amadeus, OpenWeatherMap)
2. **Протестируйте функциональность** с мок данными
3. **Интегрируйте реальные API** постепенно
4. **Настройте мониторинг** и логирование
5. **Оптимизируйте производительность** с кэшированием
6. **Масштабируйте** с платными API при необходимости

## 📞 Поддержка

Если у вас возникли проблемы с настройкой API:

1. Проверьте документацию конкретного API
2. Убедитесь в правильности API ключей
3. Проверьте лимиты использования
4. Обратитесь в поддержку API провайдера

## 🔗 Полезные ссылки

- [Amadeus API Documentation](https://developers.amadeus.com/self-service)
- [OpenWeatherMap API](https://openweathermap.org/api)
- [Google Maps API](https://developers.google.com/maps/documentation)
- [Coinbase Commerce API](https://commerce.coinbase.com/docs/api/)
- [Skyscanner API](https://skyscanner.github.io/slate/)
- [Viator API](https://developer.viator.com/docs) 