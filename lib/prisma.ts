import { PrismaClient } from '@prisma/client'

const prismaClientSingleton = () => {
  return new PrismaClient()
}

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma

let initPromise: Promise<void> | null = null

export async function ensureDatabaseInitialized() {
  if (initPromise) return initPromise

  if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL) {
    initPromise = (async () => {
      try {
        await prisma.$queryRaw`SELECT 1 FROM orders LIMIT 1`
      } catch (error) {
        console.log('📊 Initializing database on first run...')
        const { execSync } = require('child_process')

        execSync('npx prisma db push --accept-data-loss --skip-generate', { stdio: 'inherit' })
        execSync('npx tsx prisma/seed.ts', { stdio: 'inherit' })
        console.log('✅ Database initialized')
      }
    })()
  } else {
    initPromise = Promise.resolve()
  }

  return initPromise
}
