#!/bin/bash
set -e

echo "🗄️ Running database migrations..."

echo "📊 Pushing Prisma schema to database..."
npx prisma db push --accept-data-loss

echo "🌱 Seeding database with demo data..."
npx tsx prisma/seed.ts

echo "✅ Database setup completed!"
