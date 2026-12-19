import { sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await db.execute(sql`SELECT 1`)

  return apiSuccess(event, 'SUCCESS', 'Service is healthy', null)
})
