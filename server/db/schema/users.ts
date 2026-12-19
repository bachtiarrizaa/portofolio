import { uuid, pgTable, text } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  ...timestamps,
})
