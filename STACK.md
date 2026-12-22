# Технологический стек проекта Order Matching System

## Frontend

### Core Framework
- **Next.js 16.5.3** - React framework с App Router и Server Components
  - App Router для file-based роутинга
  - Server Components для server-side рендеринга
  - Turbopack для быстрой сборки
  - Built-in оптимизация изображений и шрифтов

### UI Library
- **React 19.3.1** - JavaScript библиотека для построения UI
  - React Server Components
  - Concurrent features
  - Automatic batching

### Styling
- **Tailwind CSS 4.3.3** - Utility-first CSS framework
  - Responsive design система
  - Dark mode поддержка
  - JIT (Just-In-Time) компиляция
- **@tailwindcss/turbopack 4.3.3** - Tailwind интеграция для Turbopack

### Language
- **TypeScript 5** - Статическая типизация
  - Strict mode
  - Type inference
  - Interfaces и Type aliases
  - Generic types

## Backend

### Runtime
- **Node.js 20.9.0** - JavaScript runtime
  - ES Modules поддержка
  - Native fetch API
  - Performance improvements

### Database
- **PostgreSQL 16** - Реляционная база данных
  - ACID транзакции
  - JSON поддержка
  - Full-text search
  - Индексы для производительности

### ORM
- **Prisma 5.22.0** - Next-generation ORM
  - Type-safe database client
  - Schema migrations
  - Автогенерация TypeScript типов
  - Query builder
- **@prisma/client 5.22.0** - Prisma runtime client

## Development Tools

### TypeScript Tooling
- **tsx 4.23.16** - TypeScript executor для Node.js
  - Запуск .ts файлов без компиляции
  - Используется для seed скриптов

### Type Definitions
- **@types/node** - Node.js типы
- **@types/react** - React типы
- **@types/react-dom** - React DOM типы

### Code Quality
- **ESLint 10** - JavaScript/TypeScript linter
  - Статический анализ кода
  - Проверка best practices
- **eslint-config-next 16.5.3** - ESLint конфигурация для Next.js

## Infrastructure & DevOps

### Containerization
- **Docker** - Контейнеризация для локальной разработки
- **Docker Compose** - Оркестрация PostgreSQL контейнера

### CI/CD
- **GitHub Actions** - Continuous Integration
  - Автоматический lint
  - Автоматический build
  - Security audit
  - Запуск на каждый push в main

### Hosting
- **Render** - Cloud application platform
  - Автоматический deploy из GitHub
  - Managed PostgreSQL database
  - Zero-downtime deployments
  - Free tier для демо

### Version Control
- **Git** - Распределенная система контроля версий
- **GitHub** - Хостинг репозитория и CI/CD

## Architecture Patterns

### Design Patterns
- **Server Components** - Server-side рендеринг по умолчанию
- **API Routes** - Next.js API endpoints для backend логики
- **Repository Pattern** - Prisma ORM как data access layer
- **Singleton Pattern** - Prisma Client инициализация

### Code Organization
```
app/                    # Next.js App Router
├── api/               # API endpoints
├── orders/[id]/       # Dynamic routes
└── layout.tsx         # Root layout

lib/                   # Утилиты и сервисы
├── prisma.ts         # Prisma Client singleton
└── constants.ts      # Константы и типы

prisma/               # Database layer
├── schema.prisma     # Database schema
└── seed.ts          # Seed данные

components/           # React компоненты
└── icons.tsx        # SVG иконки
```

## Data Flow

### Request Lifecycle
1. **Client Request** → Next.js Server
2. **Server Component** → Prisma ORM
3. **Prisma Client** → PostgreSQL Database
4. **Database Response** → Prisma Client
5. **Data Transformation** → React Component
6. **HTML Response** → Client Browser

### Database Schema
```prisma
Order (1) ──< (N) OrderItem

Enums:
- OrderStatus: 8 состояний
- PaymentStatus: 3 состояния
- ItemStatus: 3 состояния
```

## Performance Optimizations

### Build Time
- **Turbopack** - Rust-based bundler (3-5x быстрее Webpack)
- **SWC** - Rust-based compiler для TypeScript/JavaScript
- **Incremental builds** - Кэширование между сборками

### Runtime
- **Server Components** - Уменьшение клиентского JavaScript
- **Streaming SSR** - Постепенный рендеринг
- **Automatic code splitting** - Загрузка только необходимого кода
- **Image optimization** - Next.js Image component

### Database
- **Connection pooling** - Prisma встроенный пулинг
- **Prepared statements** - Защита от SQL injection
- **Indexes** - На frequently queried поля
- **Query optimization** - Prisma Query Engine

## Security

### Application Level
- **TypeScript** - Type safety на compile time
- **ESLint** - Static analysis для уязвимостей
- **Input validation** - Prisma schema validation
- **SQL injection protection** - Parameterized queries через Prisma

### Infrastructure Level
- **Environment variables** - Секреты не в коде
- **HTTPS** - Render автоматически
- **Database credentials** - Render managed secrets
- **GitHub Actions secrets** - CI/CD credentials

## Monitoring & Logging

### Development
- **Console logging** - Development debugging
- **Hot reload** - Next.js Fast Refresh
- **Error boundaries** - React error handling

### Production
- **Render logs** - Application logs
- **Database logs** - PostgreSQL query logs
- **GitHub Actions logs** - CI/CD logs

## Package Management

### Dependencies Management
- **npm** - Package manager
- **package-lock.json** - Deterministic builds
- **Semantic versioning** - Dependency versions

### Dependency Strategy
- **Production dependencies** - Всё необходимое для runtime
- **Dev dependencies** - Только ESLint
- **Exact versions** - Для Tailwind и Next.js
- **Caret versions** - Для остальных (^5.22.0)

## Build & Deploy Pipeline

### Local Development
```bash
npm run dev          # Next.js dev server с hot reload
npx prisma studio    # Database GUI
docker compose up    # PostgreSQL container
```

### CI/CD Pipeline
```bash
1. Git push → GitHub
2. GitHub Actions:
   - Lint (ESLint)
   - Build (Next.js)
   - Security audit (npm audit)
3. Render:
   - Detect push
   - Clone repository
   - Install dependencies
   - Prisma generate
   - Next.js build
   - Deploy
   - Auto DB init (first run)
```

## Browser Support

### Target Browsers
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

### Progressive Enhancement
- JavaScript required (SPA)
- CSS Grid and Flexbox
- Modern ES2022+ features (via Next.js transpilation)

## Environment Variables

### Required
```bash
DATABASE_URL          # PostgreSQL connection string
NODE_ENV              # production | development
NODE_VERSION          # 20.9.0
```

### Optional
```bash
PORT                  # Server port (default: 3000)
```

## Documentation

### Code Documentation
- TypeScript типы как документация
- README.md для setup инструкций
- Inline комментарии минимальны (код говорит сам)

### API Documentation
- OpenAPI spec (можно добавить)
- Type definitions из Prisma schema

## Future Enhancements

### Planned Stack Additions
- **Testing**: Jest + React Testing Library
- **E2E Testing**: Playwright
- **Monitoring**: Sentry для error tracking
- **Analytics**: Vercel Analytics или Google Analytics
- **Authentication**: NextAuth.js
- **API Documentation**: Swagger/OpenAPI
- **Caching**: Redis для session management
- **Email**: SendGrid для уведомлений

## Stack Decisions Rationale

### Why Next.js 16?
- Server Components для performance
- Built-in оптимизации
- Лучший DX (Developer Experience)
- Production-ready из коробки

### Why Prisma?
- Type safety
- Миграции из коробки
- Отличная TypeScript интеграция
- Автогенерация типов из schema

### Why Tailwind CSS?
- Быстрая разработка
- Consistency
- Оптимизация bundle size (JIT)
- Responsive design система

### Why PostgreSQL?
- ACID compliance
- Mature и надежная
- JSON support
- Free tier на Render

### Why Render?
- Simple deployment
- Free tier для demo
- Managed PostgreSQL
- Auto-deploy из GitHub
- Zero-configuration SSL

## Performance Metrics

### Expected Performance
- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s
- **Lighthouse Score**: 90+
- **Bundle Size**: ~200KB (gzipped)

### Database Performance
- **Query time**: < 100ms (simple queries)
- **Connection time**: < 50ms (pooling)
- **Index scan**: O(log n)

---

**Last Updated**: 2026-12-22  
**Version**: 1.0.0  
**Maintainer**: @kravxc
