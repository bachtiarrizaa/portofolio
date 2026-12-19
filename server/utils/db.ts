import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from "pg";

const pool = new Pool({
  connectionString: useRuntimeConfig().databaseUrl,
})

export const db = drizzle({
  client: pool,
  logger: import.meta.dev,
})