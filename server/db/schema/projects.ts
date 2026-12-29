import { sql } from 'drizzle-orm'
import { boolean, check, date, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    role: varchar('role', { length: 100 }),
    summary: text('summary'),
    problem: text('problem'),
    solution: text('solution'),
    result: text('result'),
    coverImage: text('cover_image'),
    demoUrl: text('demo_url'),
    repoUrl: text('repo_url'),
    startedOn: date('started_on'),
    finishedOn: date('finished_on'),
    isPublished: boolean('is_published').notNull().default(false),
    isFeatured: boolean('is_featured').notNull().default(false),
    ...timestamps,
  },
  (table) => [check('projects_date_check', sql`${table.finishedOn} >= ${table.startedOn}`)],
)
