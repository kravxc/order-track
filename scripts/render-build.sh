#!/bin/bash
set -e

echo "🔧 Starting Render build process..."

echo "📦 Installing dependencies..."
npm ci

echo "🗄️ Generating Prisma Client..."
npx prisma generate

echo "🔨 Building Next.js application..."
npm run build

echo "✅ Build completed successfully!"
