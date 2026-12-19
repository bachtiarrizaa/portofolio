import { sql } from 'drizzle-orm'

export default defineEventHandler(async () => {
  await db.execute(sql`SELECT 1`)

  return { status: 'ok' }
})
