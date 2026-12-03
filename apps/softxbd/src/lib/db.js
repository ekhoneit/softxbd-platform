import { PrismaClient } from "@prisma/client";

// One client per server process (dev hot reload would otherwise open new pools)
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__softxPrisma ||
  new PrismaClient({ transactionOptions: { maxWait: 10000, timeout: 30000 } });

if (process.env.NODE_ENV !== "production") globalForPrisma.__softxPrisma = prisma;
