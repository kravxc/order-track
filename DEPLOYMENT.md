# Быстрый старт для деплоя на Vercel

## Шаг 1: Подготовка репозитория

```bash
cd /Users/kirillparfirov/Desktop/testovoe/my-app
git init
git add .
git commit -m "feat: add order cabinet application"
```

## Шаг 2: Создание GitHub репозитория

1. Создайте новый репозиторий на GitHub
2. Подключите удалённый репозиторий:

```bash
git remote add origin https://github.com/YOUR_USERNAME/order-cabinet.git
git branch -M main
git push -u origin main
```

## Шаг 3: Деплой на Vercel

### Автоматический способ (рекомендуется)

1. Зайдите на https://vercel.com
2. Нажмите "Add New Project"
3. Импортируйте репозиторий с GitHub
4. Vercel автоматически обнаружит Next.js настройки
5. Нажмите "Deploy"

### CLI способ

```bash
npm i -g vercel
vercel login
vercel --prod
```

## Шаг 4: Настройка базы данных

1. В Vercel Dashboard откройте ваш проект
2. Перейдите в Storage → Create Database
3. Выберите "Postgres"
4. Создайте базу данных (Vercel автоматически добавит DATABASE_URL)

## Шаг 5: Инициализация БД в Production

```bash
# Подключитесь к проекту
vercel link

# Скачайте переменные окружения
vercel env pull .env.production.local

# Примените схему
npx prisma db push

# Заполните данными
vercel exec -- npx tsx prisma/seed.ts
```

## Шаг 6: Проверка

Откройте URL вашего проекта (например, `https://order-cabinet.vercel.app`)

Приложение автоматически откроет заявку №853933.

## Возможные проблемы

### DATABASE_URL не найден
```bash
vercel env pull .env.local
source .env.local
npx prisma db push
```

### Prisma Client не сгенерирован
```bash
npx prisma generate
vercel --prod
```

### PDF не скачивается
Убедитесь, что файл `materials/invoice-demo.pdf` скопирован в проект или загружен в Vercel Blob Storage.

## Переменные окружения для Production

```env
DATABASE_URL=<your-vercel-postgres-url>
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

Vercel автоматически устанавливает DATABASE_URL при создании Postgres базы.
