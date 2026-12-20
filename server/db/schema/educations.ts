import { check, date, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'
import { sql } from 'drizzle-orm'

export const educations = pgTable(
  'educations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    institution: varchar('institution', { length: 150 }).notNull(),
    degree: varchar('degree', { length: 100 }),
    fieldOfStudy: varchar('field_of_study', { length: 100 }),
    description: text('description'),
    startedOn: date('started_on').notNull(),
    endedOn: date('ended_on'),
    ...timestamps,
  },
  (table) => [check('educations_date_check', sql`${table.endedOn} >= ${table.startedOn}`)],
)
