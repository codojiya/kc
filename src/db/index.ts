import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema';

export type GoldenHourDb = NeonHttpDatabase<typeof schema>;

let cachedDb: GoldenHourDb | null = null;

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.trim().length > 0);
}

/**
 * Lazy Neon serverless Postgres client.
 * Returns null cleanly when DATABASE_URL is not configured so builds and guest mode work seamlessly.
 */
export function getDb(): GoldenHourDb | null {
  if (!isDatabaseConfigured()) return null;
  if (cachedDb) return cachedDb;
  const sql = neon(process.env.DATABASE_URL!);
  cachedDb = drizzle(sql, { schema });
  return cachedDb;
}
