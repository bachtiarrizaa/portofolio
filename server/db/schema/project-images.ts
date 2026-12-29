import { index, integer, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'
import { projects } from './projects'

export const projectImages = pgTable(
  'project_images',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    image: text('image').notNull(),
    caption: varchar('caption', { length: 150 }),
    sortOrder: integer('sort_order').notNull(),
    ...timestamps,
  },
  (table) => [index('project_images_project_id_index').on(table.projectId)],
)
