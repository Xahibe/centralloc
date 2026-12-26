import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: [],
    // L'adresse vient de DATABASE_URL (schema.prisma), lue à la première requête :
    // la construction du site réussit donc même sans elle.
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;