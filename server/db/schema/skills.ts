import { sql } from 'drizzle-orm'
import { index, pgTable, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'
import { skillCategories } from './skill-categories'

export const skills = pgTable(
  'skills',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => skillCategories.id, { onDelete: 'restrict' }),
    name: varchar('name', { length: 100 }).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('skills_name_unique').on(sql`lower(${table.name})`),
    index('skills_category_id_index').on(table.categoryId),
  ],
)
