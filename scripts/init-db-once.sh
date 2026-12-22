#!/bin/bash

echo "🔧 Checking if database needs initialization..."

# Try to run a simple query to check if tables exist
if npx prisma db execute --stdin <<< "SELECT 1 FROM orders LIMIT 1" 2>/dev/null; then
  echo "✅ Database already initialized, skipping..."
else
  echo "📊 Initializing database..."
  npx prisma db push --accept-data-loss
  echo "🌱 Seeding database..."
  npx tsx prisma/seed.ts
  echo "✅ Database initialization completed!"
fi
