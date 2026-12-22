# Как реализовано решение Order Matching System

## Обзор проекта

Order Matching System - это веб-приложение для управления B2B-заказами с автоматическим подбором товаров от поставщиков. Система позволяет покупателям отслеживать статус своих заявок в реальном времени.

## Архитектурные решения

### 1. Next.js 16 App Router + Server Components

**Решение:** Использование Server Components как основной паттерн рендеринга.

**Почему:**
- Прямой доступ к БД без промежуточного API слоя
- Уменьшение клиентского JavaScript bundle
- Автоматическая оптимизация загрузки данных
- Улучшенное SEO

**Реализация:**
```typescript
// app/orders/[id]/page.tsx
export default async function OrderPage({ params }: Props) {
  const { id } = await params;
  
  // Прямой запрос к БД из Server Component
  const order = await prisma.order.findUnique({
    where: { number: id },
    include: { items: true }
  });
  
  return <OrderView order={order} />;
}
```

**Преимущества:**
- Нет необходимости в отдельном API слое
- Типобезопасность от БД до UI
- Автоматическая оптимизация запросов

### 2. Prisma ORM для работы с БД

**Решение:** Prisma 5 как единственный слой доступа к данным.

**Почему:**
- Автогенерация TypeScript типов из схемы
- Type-safe запросы
- Защита от SQL injection
- Встроенные миграции

**Реализация:**

**Schema definition:**
```prisma
// prisma/schema.prisma
model Order {
  id              String        @id @default(cuid())
  number          String        @unique
  status          OrderStatus   @default(IN_SELECTION)
  paymentStatus   PaymentStatus @default(UNPAID)
  totalKopecks    Int?
  
  items           OrderItem[]
  
  @@map("orders")
}

model OrderItem {
  id                 String      @id @default(cuid())
  orderId            String
  clientName         String
  quantity           Int
  unit               String
  supplierName       String?
  unitPriceKopecks   Int?
  
  order              Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  
  @@map("order_items")
  @@index([orderId])
}
```

**Singleton pattern для Prisma Client:**
```typescript
// lib/prisma.ts
const prismaClientSingleton = () => {
  return new PrismaClient()
}

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

// Предотвращение множественных инстансов в dev mode
if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaGlobal = prisma
}
```

**Преимущества:**
- Единый источник правды для типов
- Автоматическая валидация данных
- Оптимизированные запросы

### 3. Денежные суммы в копейках (BigInt)

**Решение:** Хранение всех денежных значений в копейках как целые числа.

**Почему:**
- Избежание ошибок округленияFloat (0.1 + 0.2 ≠ 0.3)
- Точные финансовые вычисления
- Соответствие бухгалтерским стандартам

**Реализация:**
```typescript
// Схема БД
totalKopecks    Int?        // 43600 = 436.00 руб
unitPriceKopecks Int?       // 20380 = 203.80 руб

// Форматирование для UI
export function formatPrice(kopecks: bigint): string {
  const rubles = Number(kopecks) / 100;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
  }).format(rubles);
}

// Использование
{formatPrice(order.totalKopecks)} // "436,00 ₽"
```

**Преимущества:**
- Точность до копейки
- Нет потери точности при вычислениях
- Простое округление и форматирование

### 4. Автоматическая инициализация БД

**Проблема:** Render Free tier не поддерживает `preDeployCommand`.

**Решение:** Автоматическая инициализация при первом запросе.

**Реализация:**
```typescript
// lib/prisma.ts
let initPromise: Promise<void> | null = null

export async function ensureDatabaseInitialized() {
  if (initPromise) return initPromise

  if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL) {
    initPromise = (async () => {
      try {
        // Проверяем наличие таблиц
        await prisma.$queryRaw`SELECT 1 FROM orders LIMIT 1`
      } catch {
        console.log('📊 Initializing database on first run...')
        
        // Создаем схему
        execSync('npx prisma db push --accept-data-loss --skip-generate', { 
          stdio: 'inherit' 
        })
        
        // Загружаем seed данные
        execSync('npx tsx prisma/seed.ts', { 
          stdio: 'inherit' 
        })
        
        console.log('✅ Database initialized')
      }
    })()
  } else {
    initPromise = Promise.resolve()
  }

  return initPromise
}
```

**Использование:**
```typescript
// app/orders/[id]/page.tsx
export default async function OrderPage({ params }: Props) {
  await ensureDatabaseInitialized(); // Автоматическая инициализация
  
  const order = await prisma.order.findUnique(...);
  
  return <OrderView order={order} />;
}
```

**Преимущества:**
- Работает на Free tier
- Выполняется только один раз
- Последующие запросы быстрые
- Идемпотентность (безопасно вызывать много раз)

### 5. Статус-машина для заказов

**Решение:** Enum-based состояния с прогресс-индикатором.

**Реализация:**
```typescript
// lib/constants.ts
export const ORDER_STATUS_LABELS = {
  RECEIVED: "Получена",
  IN_SELECTION: "В подборе",
  READY_FOR_APPROVAL: "Готово к согласованию",
  APPROVED: "Согласовано",
  AWAITING_PAYMENT: "Ожидает оплаты",
  PAID: "Оплачено",
  IN_DELIVERY: "В доставке",
  COMPLETED: "Завершено",
  CANCELLED: "Отменено",
} as const;

export const ORDER_STATUS_PROGRESS = {
  RECEIVED: 10,
  IN_SELECTION: 30,
  READY_FOR_APPROVAL: 50,
  APPROVED: 60,
  AWAITING_PAYMENT: 70,
  PAID: 80,
  IN_DELIVERY: 90,
  COMPLETED: 100,
  CANCELLED: 0,
} as const;
```

**UI реализация:**
```typescript
// Прогресс-бар
<div className="w-full bg-gray-200 rounded-full h-2">
  <div
    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
    style={{ width: `${ORDER_STATUS_PROGRESS[displayStatus]}%` }}
  />
</div>
```

**Преимущества:**
- Понятная визуализация прогресса
- Type-safe статусы
- Легко расширяемая система

### 6. Tailwind CSS для стилизации

**Решение:** Utility-first подход без CSS файлов.

**Почему:**
- Быстрая разработка
- Consistency из коробки
- Tree-shaking неиспользуемых стилей
- Responsive design система

**Реализация:**
```typescript
// Status badge с динамической расцветкой
<span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
  status === 'PAID' 
    ? 'bg-blue-100 text-blue-800'
    : 'bg-amber-100 text-amber-800'
}`}>
  {ORDER_STATUS_LABELS[status]}
</span>
```

**Адаптивность:**
```typescript
// Mobile-first подход
<div className="
  grid grid-cols-1           // Mobile: 1 колонка
  sm:grid-cols-2             // Tablet: 2 колонки
  gap-x-4 gap-y-3            // Отступы
  text-sm                    // Размер текста
">
  <dl>...</dl>
</div>
```

**Преимущества:**
- Нет naming conventions проблем
- Нет CSS конфликтов
- Оптимизированный bundle

### 7. TypeScript строгая типизация

**Решение:** Strict mode + типы на всех уровнях.

**Реализация:**

**Prisma автогенерация типов:**
```typescript
import { Order, OrderItem, OrderStatus } from "@prisma/client";

// Prisma автоматически создает типы из schema
type OrderWithItems = Order & {
  items: OrderItem[]
}
```

**Component props:**
```typescript
interface OrderPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
}

export default async function OrderPage({
  params,
  searchParams,
}: OrderPageProps) {
  // TypeScript проверяет типы
}
```

**Type-safe константы:**
```typescript
export const ORDER_STATUS_LABELS = {
  RECEIVED: "Получена",
  // ...
} as const;

// Type inference
type OrderStatusKey = keyof typeof ORDER_STATUS_LABELS;
```

**Преимущества:**
- Ошибки на этапе компиляции, а не runtime
- Autocomplete в IDE
- Рефакторинг безопасен

### 8. CI/CD Pipeline

**Решение:** GitHub Actions + Render auto-deploy.

**Реализация:**

**GitHub Actions workflow:**
```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint

  build:
    runs-on: ubuntu-latest
    needs: lint
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npx prisma generate
      - run: npm run build

  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm audit --audit-level=moderate
```

**Render configuration:**
```yaml
# render.yaml
services:
  - type: web
    name: order-matching-system
    runtime: node
    plan: free
    buildCommand: bash scripts/render-build.sh
    startCommand: npm run start
    envVars:
      - key: NODE_ENV
        value: production
      - key: NODE_VERSION
        value: 20.9.0
      - key: DATABASE_URL
        fromDatabase:
          name: order-matching-db
          property: connectionString
    autoDeploy: true

databases:
  - name: order-matching-db
    plan: free
    postgresMajorVersion: 16
```

**Deploy flow:**
```
1. Developer: git push origin main
2. GitHub Actions:
   - Run ESLint ✓
   - Run build ✓
   - Run security audit ✓
3. Render (auto-triggered):
   - Clone repository
   - Install dependencies
   - Prisma generate
   - Next.js build
   - Deploy with zero-downtime
4. First request:
   - Auto DB initialization
5. Service Live ✓
```

**Преимущества:**
- Автоматическая проверка качества кода
- Быстрый feedback на ошибки
- Автоматический deploy проверенного кода
- Zero-downtime deployments

## Оптимизации производительности

### 1. Database Query Optimization

**Single pass через items:**
```typescript
// Оптимизация: один проход вместо нескольких filter()
const { matched, pending } = order.items.reduce(
  (acc, item) => {
    if (item.status === "MATCHED") acc.matched.push(item);
    else if (item.status === "PENDING") acc.pending.push(item);
    return acc;
  },
  { matched: [] as typeof order.items, pending: [] as typeof order.items }
);
```

**Include relations:**
```typescript
// Eager loading вместо N+1 queries
const order = await prisma.order.findUnique({
  where: { number: id },
  include: {
    items: {
      orderBy: { position: "asc" }, // Сортировка на DB уровне
    },
  },
});
```

### 2. Next.js Optimizations

**Dynamic force для real-time данных:**
```typescript
export const dynamic = "force-dynamic";
export const revalidate = 0;
```

**Turbopack для быстрой сборки:**
- 3-5x быстрее Webpack
- Rust-based bundler
- Incremental compilation

### 3. Bundle Size Optimization

**Tree-shaking с Tailwind JIT:**
- Только используемые CSS классы в production
- Automatic purging неиспользуемых стилей

**Code splitting:**
- Автоматическое splitting по роутам
- Dynamic imports для lazy loading

## Безопасность

### 1. SQL Injection Protection

**Prisma parameterized queries:**
```typescript
// Безопасно: Prisma автоматически параметризует
await prisma.order.findUnique({
  where: { number: userInput } // Защищено
});

// Вместо небезопасного:
// db.query(`SELECT * FROM orders WHERE number = '${userInput}'`)
```

### 2. Type Safety

**TypeScript предотвращает runtime ошибки:**
```typescript
// Компиляция упадет если status неправильный
const label = ORDER_STATUS_LABELS[status]; // ✓ Type-safe

// Вместо:
// const label = labels[status]; // Runtime error если status = undefined
```

### 3. Environment Variables

**Секреты не в коде:**
```typescript
const databaseUrl = process.env.DATABASE_URL; // ✓ Из env

// Никогда:
// const databaseUrl = "postgresql://user:pass@host/db"; // ✗
```

## Проблемы и решения

### Проблема 1: Render Free Tier не поддерживает preDeployCommand

**Решение:** Автоматическая инициализация БД при первом запросе.

**Детали:**
- Проверка наличия таблиц через try/catch
- Lazy initialization с memoization
- Идемпотентность через Promise caching

### Проблема 2: Dependencies для production build

**Проблема:** `npm ci` на Render не устанавливал devDependencies, а TypeScript, Prisma, Tailwind были нужны для build.

**Решение:** Переместить все build-time зависимости в `dependencies`:
```json
{
  "dependencies": {
    "@prisma/client": "^5.22.0",
    "prisma": "^5.22.0",           // Для генерации
    "typescript": "^5",             // Для компиляции
    "@types/node": "^20",          // Для типов
    "tailwindcss": "4.3.3",        // Для стилей
    "@tailwindcss/turbopack": "4.3.3",
    "tsx": "^4.23.16"              // Для seed скрипта
  }
}
```

### Проблема 3: Next.js 16 требует Node.js 20.9.0+

**Решение:** Явное указание версии Node.js:
```yaml
# render.yaml
envVars:
  - key: NODE_VERSION
    value: 20.9.0
```

```yaml
# .github/workflows/ci.yml
- uses: actions/setup-node@v4
  with:
    node-version: '20'
```

## Метрики проекта

### Код
- **TypeScript:** 100% типизация
- **Lines of Code:** ~1,500
- **Components:** 2 страницы + 1 API endpoint
- **Database Models:** 2 (Order, OrderItem) + 3 Enums

### Performance
- **Build time:** ~5-7 минут на Render
- **First request:** 30-60 секунд (инициализация БД)
- **Subsequent requests:** < 500ms
- **Bundle size:** ~200KB (gzipped)

### Dependencies
- **Production:** 12 пакетов
- **Development:** 2 пакета (ESLint)
- **Total:** 66 packages (с транзитивными зависимостями)

## Выводы

### Что получилось хорошо

1. **Type Safety** - TypeScript + Prisma дают 100% типизацию от БД до UI
2. **Developer Experience** - Next.js 16 + Turbopack = быстрая разработка
3. **Zero Config** - Minimal configuration, всё работает из коробки
4. **CI/CD** - Полностью автоматизированный deploy pipeline
5. **Free Hosting** - Render Free tier достаточно для demo

### Что можно улучшить

1. **Testing** - Добавить unit и E2E тесты
2. **Error Handling** - Более детальная обработка ошибок
3. **Monitoring** - Sentry или подобное для tracking ошибок
4. **Caching** - Redis для кэширования запросов
5. **Authentication** - NextAuth.js для реальных пользователей

### Уроки

1. **Free tier limitations** - Render Free tier не поддерживает preDeployCommand, пришлось делать автоинициализацию
2. **Dependencies management** - Build-time зависимости должны быть в `dependencies`, не в `devDependencies`
3. **Database initialization** - Идемпотентная инициализация через Promise memoization работает отлично
4. **TypeScript strict mode** - Строгая типизация спасает от множества runtime ошибок

---

**Дата:** 2026-12-22  
**Автор:** @kravxc  
**Технологический стек:** Next.js 16 + React 19 + TypeScript 5 + Prisma 5 + PostgreSQL 16 + Tailwind CSS 4
