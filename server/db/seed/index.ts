import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { experiencesSeed } from './experiences'
import { usersSeed } from './user'

const databaseUrl = process.env.NUXT_DATABASE_URL

if (!databaseUrl) {
  throw new Error('NUXT_DATABASE_URL is required')
}

const pool = new Pool({ connectionString: databaseUrl })
const db = drizzle({ client: pool })

try {
  await usersSeed(db)
  await experiencesSeed(db)
} finally {
  await pool.end()
}
