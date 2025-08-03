#!/bin/bash

echo "🚀 Подготовка к деплою UltiBooking Platform через GitHub..."
echo "=========================================================="

# Проверяем, инициализирован ли git
if [ ! -d ".git" ]; then
    echo "📦 Инициализация Git репозитория..."
    git init
    git add .
    git commit -m "Initial commit: UltiBooking Platform v2.0.0"
    git branch -M main
    echo "✅ Git репозиторий инициализирован"
else
    echo "✅ Git репозиторий уже существует"
fi

# Проверяем, есть ли remote origin
if ! git remote get-url origin &> /dev/null; then
    echo ""
    echo "🔗 Настройка GitHub репозитория..."
    echo "📝 Введите URL вашего GitHub репозитория:"
    echo "   Пример: https://github.com/YOUR_USERNAME/ultibooking-platform.git"
    read -p "GitHub URL: " github_url
    
    if [ -n "$github_url" ]; then
        git remote add origin "$github_url"
        echo "✅ Remote origin добавлен: $github_url"
    else
        echo "❌ URL не указан. Пропускаем настройку remote."
    fi
else
    echo "✅ Remote origin уже настроен: $(git remote get-url origin)"
fi

# Создаем .gitignore если его нет
if [ ! -f ".gitignore" ]; then
    echo "📝 Создание .gitignore..."
    cat > .gitignore << EOF
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Production builds
client/build/
dist/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
jspm_packages/

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env

# IDE files
.vscode/
.idea/
*.swp
*.swo

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Vercel
.vercel
EOF
    echo "✅ .gitignore создан"
fi

# Коммитим изменения
echo "📝 Коммит изменений..."
git add .
git commit -m "feat: Add Vercel deployment configuration

- Add vercel.json configuration
- Add server-vercel.js for production
- Update API service for production URLs
- Add deployment documentation
- Add AI recommendations component
- Add crypto payments support"

# Пушим в GitHub
if git remote get-url origin &> /dev/null; then
    echo "🚀 Отправка в GitHub..."
    git push -u origin main
    echo "✅ Код отправлен в GitHub"
    
    echo ""
    echo "🎉 Отлично! Теперь выполните следующие шаги:"
    echo ""
    echo "1️⃣ Перейдите на https://vercel.com"
    echo "2️⃣ Войдите через GitHub"
    echo "3️⃣ Нажмите 'New Project'"
    echo "4️⃣ Выберите ваш репозиторий 'ultibooking-platform'"
    echo "5️⃣ Настройте переменные окружения:"
    echo "   - NODE_ENV=production"
    echo "   - REACT_APP_API_URL=https://your-project.vercel.app/api"
    echo "   - STRIPE_SECRET_KEY=sk_test_your_stripe_key"
    echo "   - JWT_SECRET=your-super-secret-jwt-key"
    echo "6️⃣ Нажмите 'Deploy'"
    echo ""
    echo "🌐 После деплоя ваше приложение будет доступно по адресу:"
    echo "   https://your-project.vercel.app"
    echo ""
    echo "📊 Проверьте API:"
    echo "   https://your-project.vercel.app/health"
    echo "   https://your-project.vercel.app/api/properties"
    echo "   https://your-project.vercel.app/api/ai/recommendations"
else
    echo ""
    echo "⚠️  Remote origin не настроен."
    echo "📝 Для деплоя на Vercel:"
    echo "1. Создайте репозиторий на GitHub"
    echo "2. Выполните: git remote add origin YOUR_GITHUB_URL"
    echo "3. Выполните: git push -u origin main"
    echo "4. Следуйте инструкциям выше для деплоя на Vercel"
fi

echo ""
echo "📚 Подробная документация: DEPLOYMENT.md"
echo "🔧 Конфигурация Vercel: vercel.json"
echo "🚀 Production сервер: server/server-vercel.js" 