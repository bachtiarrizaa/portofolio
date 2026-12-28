import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'

export const loginThrottles = pgTable('login_throttles', {
  key: text('key').primaryKey(),
  attempts: integer('attempts').notNull(),
  resetAt: timestamp('reset_at', { withTimezone: true }).notNull(),
  ...timestamps,
})
