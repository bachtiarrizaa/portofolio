import { check, date, pgTable, text, unique, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'
import { sql } from 'drizzle-orm'

export const experiences = pgTable(
  'experiences',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    company: varchar('company', { length: 150 }).notNull(),
    position: varchar('position', { length: 150 }).notNull(),
    location: text('location'),
    description: text('description'),
    startedOn: date('started_on').notNull(),
    endedOn: date('ended_on'),
    ...timestamps,
  },
  (table) => [
    check('experiences_date_check', sql`${table.endedOn} >= ${table.startedOn}`),
    unique('experiences_unique').on(table.company, table.position, table.startedOn),
  ],
)
