import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

// max caps how many connections one cold-started serverless instance can
// open against the DB — pair with Neon's pooled ("-pooler") connection
// string for DATABASE_URL in production.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL!, max: 5 })

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}
