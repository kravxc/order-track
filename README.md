# Order Matching System

Веб-приложение для управления B2B-заказами с автоматическим подбором товаров от поставщиков.

## Демо

- **Локальная версия**: http://localhost:3000
- **Demo заявка**: http://localhost:3000/orders/853933

## Описание

Система управления B2B-заказами с функциями:

### Для покупателей
- Визуальный прогресс обработки заявки с процентами
- Таблица подобранных товаров с ценами и сроками
- Отслеживание необработанных позиций
- Автоматический расчёт итоговой суммы
- Скачивание счёта в PDF
- Цветовая индикация статусов

### Технические особенности
- Real-time обновление статусов
- Адаптивный дизайн (desktop/mobile)
- Server-side рендеринг для быстрой загрузки
- Типобезопасность на всех уровнях

### Система статусов

| Статус | Описание | Прогресс |
|--------|----------|----------|
| **Получена** | Заявка принята в обработку | 10% |
| **В подборе** | Менеджеры подбирают товары | 30% |
| **Готово к согласованию** | Все позиции обработаны | 50% |
| **Согласовано** | Заявка согласована, готовим счёт | 60% |
| **Ожидает оплаты** | Счёт выставлен | 70% |
| **Оплачено** | Платёж получен | 80% |
| **В доставке** | Товар отгружен | 90% |
| **Завершено** | Заказ выполнен | 100% |

## Технологический стек

| Категория | Технологии |
|-----------|------------|
| **Framework** | Next.js 16.5.3 (App Router, Server Components) |
| **UI Library** | React 19.3.1 |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4.3.3 |
| **Database** | PostgreSQL 16 |
| **ORM** | Prisma 5.22.0 |
| **Containerization** | Docker & Docker Compose |
| **Deployment** | Vercel |

## Быстрый старт

### Требования
- Node.js 20.9.0+ 
- Docker Desktop
- npm или yarn

### Установка и запуск

```bash
# 1. Клонируйте репозиторий
git clone https://github.com/yourusername/order-matching-system.git
cd order-matching-system

# 2. Установите зависимости
npm install

# 3. Запустите PostgreSQL в Docker
docker compose up -d

# 4. Инициализируйте базу данных
npx prisma db push
npx tsx prisma/seed.ts

# 5. Запустите dev-сервер
npm run dev

# 6. Откройте браузер
# http://localhost:3000
```

### Проверка работоспособности

```bash
# Проверить статус БД
docker compose ps

# Проверить подключение к БД
npx prisma studio

# Посмотреть логи
docker compose logs postgres
```

## Структура базы данных

### ERD диаграмма

```
┌─────────────────────────────────────────┐
│ orders                                   │
├──────────────────────────────────────────┤
│ id              Int      PK              │
│ number          String   UNIQUE          │
│ status          Enum                     │
│ paymentStatus   Enum                     │
│ totalKopecks    BigInt                   │
│ buyerName       String                   │
│ buyerInn        String                   │
│ buyerKpp        String?                  │
│ buyerAddress    String                   │
│ buyerEmail      String                   │
│ invoiceNumber   String?                  │
│ invoiceFilename String?                  │
│ createdAt       DateTime                 │
│ updatedAt       DateTime                 │
└──────────────────┬───────────────────────┘
                   │ 1
                   │
                   │ N
┌──────────────────┴───────────────────────┐
│ order_items                               │
├───────────────────────────────────────────┤
│ id                 Int       PK           │
│ orderId            Int       FK           │
│ position           Int                    │
│ status             Enum                   │
│ clientName         String                 │
│ quantity           Decimal                │
│ unit               String                 │
│ supplierName       String?                │
│ supplierSku        String?                │
│ unitPriceKopecks   BigInt                 │
│ lineTotalKopecks   BigInt                 │
│ shippingEta        String?                │
└───────────────────────────────────────────┘
```

### Таблица `orders`
Основная информация о заказе:
- **number** — Уникальный номер заявки (например, "853933")
- **status** — Текущий статус обработки (RECEIVED, IN_SELECTION, READY_FOR_APPROVAL, APPROVED, AWAITING_PAYMENT, PAID, IN_DELIVERY, COMPLETED)
- **paymentStatus** — Статус оплаты (PENDING, PAID)
- **totalKopecks** — Итоговая сумма в копейках (BigInt для точности)
- **buyerName, buyerInn, buyerKpp** — Реквизиты покупателя
- **buyerAddress, buyerEmail** — Контактная информация
- **invoiceNumber, invoiceFilename** — Данные счёта

### Таблица `order_items`
Позиции заказа:
- **orderId** — Связь с заказом (FK → orders.id)
- **position** — Порядковый номер позиции
- **status** — Статус позиции (PENDING, MATCHED)
- **clientName** — Название товара от клиента
- **quantity, unit** — Количество и единица измерения
- **supplierName, supplierSku** — Подобранный товар поставщика
- **unitPriceKopecks, lineTotalKopecks** — Цены в копейках
- **shippingEta** — Срок отгрузки

### Почему копейки (kopecks)?
Хранение денег в копейках (целые числа) вместо рублей (float):
- Нет ошибок округления (0.1 + 0.2 ≠ 0.3 в float)
- Точные вычисления
- Соответствие бухгалтерским стандартам
- Prisma BigInt для больших сумм без потери точности

## Архитектура

### Next.js 16 App Router

```
app/
├── page.tsx                      # Главная (редирект на demo)
├── orders/
│   └── [id]/
│       └── page.tsx             # Страница заявки (Server Component)
└── api/
    └── invoice/
        └── [orderId]/
            └── route.ts         # PDF генерация
```

**Преимущества Server Components:**
- Автоматическая оптимизация загрузки данных
- Уменьшенный размер клиентского bundle
- Улучшенное SEO
- Безопасность (БД-запросы только на сервере)
- Быстрая навигация с Next.js Link

### Файловая структура

```
order-matching-system/
├── app/                          # Next.js App Router
│   ├── api/invoice/[orderId]/    # API endpoint для PDF
│   ├── orders/[id]/              # Динамический роут заказа
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/                   # React компоненты
│   └── icons.tsx                 # SVG иконки
├── lib/                          # Утилиты и конфигурация
│   ├── prisma.ts                 # Prisma Client singleton
│   └── constants.ts              # Статусы, форматирование
├── prisma/                       # Database
│   ├── schema.prisma             # Prisma схема
│   └── seed.ts                   # Seed данные
├── public/                       # Статические файлы
├── .env                          # Переменные окружения
├── docker-compose.yml            # PostgreSQL контейнер
├── package.json                  # Dependencies
└── tsconfig.json                 # TypeScript config
```

### Ключевые паттерны

**1. Server Components для data fetching**
```typescript
// app/orders/[id]/page.tsx
export default async function OrderPage({ params }: Props) {
  const { id } = await params;
  
  // Прямой доступ к БД без API layer
  const order = await prisma.order.findUnique({
    where: { number: id },
    include: { items: true }
  });
  
  return <OrderView order={order} />;
}
```

**2. Dynamic Force для real-time данных**
```typescript
export const dynamic = "force-dynamic";
export const revalidate = 0;
```

**3. Типобезопасность на всех уровнях**
```typescript
// Prisma автогенерирует типы из схемы
import { Order, OrderItem } from "@prisma/client";

// TypeScript проверяет соответствие
const order: Order = await prisma.order.findUnique(...);
```

**4. Денежные суммы в копейках (BigInt)**
```typescript
// Хранение
totalKopecks: BigInt

// Форматирование
export function formatPrice(kopecks: bigint): string {
  const rubles = Number(kopecks) / 100;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
  }).format(rubles);
}
```

## Деплой на Vercel

### Автоматический деплой

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/order-matching-system)

### Ручной деплой

```bash
# 1. Создайте репозиторий на GitHub
git init
git add .
git commit -m "feat: initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/order-matching-system.git
git push -u origin main

# 2. Установите Vercel CLI
npm i -g vercel

# 3. Залогиньтесь и подключите проект
vercel login
vercel link

# 4. Создайте PostgreSQL в Vercel Dashboard
# Dashboard → Storage → Create Database → Postgres
# DATABASE_URL добавится автоматически в Environment Variables

# 5. Загрузите env-переменные локально
vercel env pull .env.local

# 6. Инициализируйте production БД
npx prisma db push
vercel exec -- npx tsx prisma/seed.ts

# 7. Задеплойте проект
vercel --prod
```

### Environment Variables

```bash
# .env (локальная разработка)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/order_cabinet?schema=public"

# Vercel Environment Variables (production)
# DATABASE_URL устанавливается автоматически при создании Postgres
# Дополнительных переменных не требуется
```

### Проверка после деплоя

```bash
# Проверить БД
vercel env ls

# Посмотреть логи
vercel logs

# Открыть production URL
vercel open
```

## Деплой на Render

### Автоматический деплой через Blueprint

```bash
# 1. Создайте репозиторий на GitHub (если еще не создан)
git init
git add .
git commit -m "feat: initial commit with Render config"
git branch -M main
git remote add origin https://github.com/yourusername/order-matching-system.git
git push -u origin main

# 2. Используйте автоматический деплой скрипт
bash scripts/deploy.sh
```

### Ручной деплой

**Шаг 1: Подготовка репозитория**
```bash
# Убедитесь, что код в GitHub
git add .
git commit -m "feat: add Render deployment configuration"
git push origin main
```

**Шаг 2: Создание сервисов в Render Dashboard**

1. Перейдите на https://dashboard.render.com
2. Нажмите "New +" → "Blueprint"
3. Подключите ваш GitHub репозиторий
4. Render автоматически обнаружит `render.yaml`
5. Нажмите "Apply" для создания сервисов

**Что будет создано:**
- **Web Service**: order-matching-system (Next.js приложение)
- **PostgreSQL Database**: order-matching-db (PostgreSQL 16)
- **Auto-deploy**: автоматический деплой при push в main

**Шаг 3: Инициализация БД (вручную)**

После первого деплоя выполните:

1. Откройте Shell в Render Dashboard (Web Service → Shell)
2. Выполните команды:

```bash
# Применить схему БД
npx prisma db push

# Заполнить демо данными
npx tsx prisma/seed.ts
```

### Environment Variables

Render автоматически настроит:
```bash
NODE_ENV=production
DATABASE_URL=<auto-generated-from-database>
```

### Проверка после деплоя

```bash
# Откройте ваш URL
# https://order-matching-system.onrender.com

# Проверьте логи в Dashboard
# Render Dashboard → order-matching-system → Logs

# Проверьте БД
# Render Dashboard → order-matching-db → Connect
```

### CI/CD Pipeline

При каждом push в `main`:

1. **GitHub Actions** запускает:
   - Lint проверку
   - Build проверку
   - Security audit

2. **Render** автоматически:
   - Загружает новый код
   - Запускает `scripts/render-build.sh`
   - Деплоит новую версию
   - Zero-downtime deployment

### Troubleshooting

**Проблема: Build fails**
```bash
# Проверьте логи в Render Dashboard
# Убедитесь что все зависимости в package.json
```

**Проблема: Database connection error**
```bash
# Проверьте что DATABASE_URL правильно настроен
# Render Dashboard → Environment Variables
```

**Проблема: Prisma errors**
```bash
# Вручную запустите миграции через Shell
npx prisma db push
npx prisma generate
```

## Дизайн-решения

### UI/UX принципы

**1. Визуальная иерархия**
- Крупные элементы: номер заявки (24px), итоговая сумма (30px)
- Прогресс-бар с анимацией и процентами
- Цветовое кодирование статусов (синий = активный, янтарный = ожидание)
- Явные индикаторы для необработанных позиций

**2. Адаптивность**
```
Desktop (≥1024px)  : Полная таблица с 6 колонками
Tablet (640-1024px): Responsive flex layout
Mobile (<640px)    : Горизонтальная прокрутка таблицы
```

**3. Accessibility**
- Семантичный HTML (`<table>`, `<th>`, `<dl>`)
- Контрастность текста (WCAG AA)
- Responsive без потери информации
- Неразрывные пробелы для чисел с единицами (32&nbsp;шт)
- Неразрывные дефисы в заголовках (Кол‑во)

**4. Типографика**
```css
Заголовки: font-bold text-2xl (36px)
Тело:      text-sm (14px)
Мелкий:    text-xs (12px)
Акценты:   font-medium или font-semibold
```

**5. Цветовая схема**
```
Gray-50:  Фон страницы (#F9FAFB)
White:    Карточки
Blue-600: Прогресс, активные статусы
Amber:    Ожидания, предупреждения
Gray-900: Основной текст
Gray-500: Вторичный текст
```

### Компоненты

**Статус Badge**
```tsx
<span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
  Оплачено
</span>
```

**Прогресс-бар**
```tsx
<div className="w-full bg-gray-200 rounded-full h-2">
  <div 
    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
    style={{ width: `${progress}%` }}
  />
</div>
```

**Таблица товаров**
- Sticky header при прокрутке (может быть добавлен)
- Zebra striping для pending items (bg-gray-50)
- Hover эффекты на строках
- Выравнивание: текст влево, числа вправо

## API Endpoints

### GET `/orders/[id]`
Страница просмотра заказа (Server Component)

**Параметры:**
- `id` (path) — Номер заявки (например, "853933")
- `status` (query, optional) — Демо-режим для тестирования статусов

**Пример:**
```bash
# Просмотр заказа
curl http://localhost:3000/orders/853933

# Демо статуса (для презентации)
curl http://localhost:3000/orders/853933?status=PAID
```

### GET `/api/invoice/[orderId]`
Скачивание счёта в PDF

**Параметры:**
- `orderId` (path) — Номер заявки

**Пример:**
```bash
curl -O http://localhost:3000/api/invoice/853933
# Скачает файл invoice-853933.pdf
```

**Response:**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="invoice-853933.pdf"
```

## Демо данные

Seed скрипт создаёт тестовую заявку №853933:

| Параметр | Значение |
|----------|----------|
| **Покупатель** | ООО "ТехноМаркет" |
| **ИНН / КПП** | 7701234567 / 770101001 |
| **Адрес** | Москва, ул. Ленина, д. 10 |
| **Email** | zakaz@technomarket.ru |
| **Товаров** | 10 позиций |
| **Статус** | В подборе (30%) |
| **Сумма** | ~436,000 ₽ |

**Позиции заказа:**
- 8 позиций MATCHED (подобраны)
- 2 позиции PENDING (ожидают подбора)

## Скрипты

```bash
# Development
npm run dev          # Запуск dev-сервера на :3000

# Build
npm run build        # Production build
npm run start        # Запуск production сервера

# Database
npx prisma studio    # GUI для просмотра БД
npx prisma db push   # Синхронизация схемы с БД
npx tsx prisma/seed.ts  # Заполнение тестовыми данными

# Docker
docker compose up -d        # Запуск PostgreSQL
docker compose down         # Остановка
docker compose logs postgres  # Логи PostgreSQL

# Linting
npm run lint         # ESLint проверка
```

## Production Roadmap

Для полноценного production потребуется:

### Аутентификация и авторизация
- [ ] Next-Auth или Auth0 интеграция
- [ ] Роли пользователей (покупатель, менеджер, админ)
- [ ] JWT токены для API
- [ ] Rate limiting

### Уведомления
- [ ] Email уведомления (SendGrid, AWS SES)
- [ ] SMS уведомления о смене статуса
- [ ] WebSocket для real-time обновлений
- [ ] Push-уведомления в PWA

### Расширенные функции
- [ ] История изменений (audit log)
- [ ] Поиск и фильтрация заявок
- [ ] Экспорт данных (Excel, CSV)
- [ ] Массовые операции
- [ ] Комментарии и чат по заявке

### Интеграции
- [ ] ERP система (1С, SAP)
- [ ] Payment gateway (ЮKassa, Cloudpayments)
- [ ] Логистика (СДЭК, DPD)
- [ ] CRM (Bitrix24, amoCRM)

### Мониторинг и аналитика
- [ ] Sentry для error tracking
- [ ] Google Analytics / Yandex Metrika
- [ ] Grafana дашборды
- [ ] Логирование (Winston, Pino)
- [ ] Performance monitoring (New Relic, Datadog)

### Безопасность
- [ ] HTTPS обязательный
- [ ] CSRF защита
- [ ] XSS санитизация
- [ ] SQL injection защита (уже есть через Prisma)
- [ ] Rate limiting на API
- [ ] Регулярные security аудиты

## Лицензия

MIT License

## AI Attribution

Проект разработан с помощью [Claude Code](https://claude.com/claude-code) (Anthropic).  
Все технические решения проверены и протестированы вручную.

---

**Важное примечание**: Все данные в демо являются вымышленными и предназначены только для учебных целей. Не используйте для реальных платёжных операций.

**Дата последнего обновления**: Декабрь 2026
