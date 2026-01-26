/**
 * ============================================================================
 * DATABASE CLIENT CONFIGURATION
 * ============================================================================
 * 
 * This file sets up and exports the Prisma database client.
 * Prisma is an ORM (Object-Relational Mapping) tool that provides a type-safe
 * database client for PostgreSQL.
 * 
 * IMPORTANT: We use a singleton pattern to prevent multiple database connections
 * in development mode, which can cause issues with hot-reloading in Next.js.
 */

// Import PrismaClient from the @prisma/client package
// This is the main client that we use to interact with the database
import { PrismaClient } from '@prisma/client'

// Store a reference to the global object
// In Node.js, globalThis refers to the global scope
// We use this to store the Prisma client instance across hot-reloads
const globalForPrisma = globalThis

/**
 * Create and export the Prisma client instance
 * 
 * This uses a singleton pattern:
 * - If a Prisma client already exists in global scope (from a previous hot-reload),
 *   we reuse it to prevent creating multiple database connections
 * - Otherwise, we create a new PrismaClient instance
 * 
 * Logging configuration:
 * - In development: Log all queries, errors, and warnings (helpful for debugging)
 * - In production: Only log errors (to reduce noise in logs)
 */
export const prisma =
  // Check if Prisma client already exists in global scope
  globalForPrisma.prisma ||
  // If not, create a new PrismaClient instance with logging configuration
  new PrismaClient({
    // Log configuration: in development, log queries/errors/warnings; in production, only errors
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

// In non-production environments (development), store the Prisma client in global scope
// This ensures that during Next.js hot-reloads, we reuse the same database connection
// instead of creating a new one each time, which would exhaust database connections
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Export the Prisma client as the default export
// This allows other files to import it with: import prisma from '@/lib/db'
export default prisma

