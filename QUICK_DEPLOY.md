# 🚀 Быстрый деплой UltiBooking Platform

## 📋 Что нужно сделать

### 1. Создать репозиторий на GitHub
1. Перейдите на [github.com](https://github.com)
2. Нажмите "New repository"
3. Название: `ultibooking-platform`
4. Описание: `UltiBooking Platform - AI-powered booking platform`
5. Сделайте репозиторий Public
6. НЕ инициализируйте с README (у нас уже есть)

### 2. Загрузить код в GitHub
```bash
# Добавить remote origin (замените YOUR_USERNAME на ваш username)
git remote add origin https://github.com/YOUR_USERNAME/ultibooking-platform.git

# Отправить код в GitHub
git push -u origin main
```

### 3. Деплой на Vercel
1. Перейдите на [vercel.com](https://vercel.com)
2. Войдите через GitHub
3. Нажмите "New Project"
4. Выберите репозиторий `ultibooking-platform`
5. Настройте переменные окружения:

```
NODE_ENV=production
REACT_APP_API_URL=https://your-project.vercel.app/api
STRIPE_SECRET_KEY=sk_test_your_stripe_key
JWT_SECRET=your-super-secret-jwt-key
```

6. Нажмите "Deploy"

## ✅ Готово!

Ваше приложение будет доступно по адресу:
- **Frontend**: https://your-project.vercel.app
- **API**: https://your-project.vercel.app/api
- **Health Check**: https://your-project.vercel.app/health

## 🧪 Тестирование

После деплоя проверьте:
- ✅ Главная страница загружается
- ✅ AI рекомендации работают
- ✅ Криптоплатежи создаются
- ✅ API endpoints отвечают

## 📞 Поддержка

Если что-то не работает:
1. Проверьте логи в Vercel Dashboard
2. Убедитесь что все переменные окружения настроены
3. Проверьте что репозиторий публичный

---

**UltiBooking Platform** готов к использованию! 🎉 