import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaUrl?: string;
};

function getPrismaInstance(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi. Salin .env.example ke .env lalu isi connection string PostgreSQL."
    );
  }
  if (globalForPrisma.prisma && globalForPrisma.prismaUrl === connectionString) {
    return globalForPrisma.prisma;
  }
  const adapter = new PrismaPg({
    connectionString,
    max: 15,
    idleTimeoutMillis: 30_000,
  });
  const client = new PrismaClient({ adapter });
  globalForPrisma.prisma = client;
  globalForPrisma.prismaUrl = connectionString;
  return client;
}

/**
 * Lazy Proxy over the singleton PrismaClient so module import during Next.js build-time
 * route analysis does not eagerly require DATABASE_URL before runtime, and runtime requests
 * reuse a single bounded PostgreSQL connection pool in both dev and production.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrismaInstance();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export default prisma;
