import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Vercel serverless + Supabase shared pooler:
 * - Always use Supavisor transaction mode (6543), not session mode (5432).
 * - Disable Prisma's named prepared statements for the shared transaction pooler.
 * - Keep each serverless instance's Prisma pool small to avoid exhausting the
 *   Supabase connection limits while allowing dashboard queries to run concurrently.
 *
 * The dashboard may still contain the Session pooler URI; normalize it here
 * so a stale/manual port setting cannot silently reintroduce the issue.
 */
function getDatabaseUrl() {
  const rawUrl = process.env.DATABASE_URL

  if (!rawUrl) {
    throw new Error('DATABASE_URL is not configured')
  }

  const url = new URL(rawUrl)

  if (url.hostname.endsWith('.pooler.supabase.com')) {
    url.port = '6543'
    url.searchParams.set('pgbouncer', 'true')
    url.searchParams.set('connection_limit', '5')
    url.searchParams.set('pool_timeout', '30')
  }

  return url.toString()
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

// Reuse the same client within a warm serverless instance and during dev HMR.
globalForPrisma.prisma = prisma
