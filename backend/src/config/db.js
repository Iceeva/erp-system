// backend/src/config/db.js
// Client Prisma en singleton — évite l'épuisement des connexions en
// environnement serverless (Vercel) où le module peut être ré-exécuté
// à chaque invocation à froid.
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__erpPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__erpPrisma = prisma;
}

export default prisma;
