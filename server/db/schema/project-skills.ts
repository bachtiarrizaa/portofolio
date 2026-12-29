import { index, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'
import { projects } from './projects'
import { skills } from './skills'

export const projectSkills = pgTable(
  'project_skills',
  {
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    skillId: uuid('skill_id')
      .notNull()
      .references(() => skills.id, { onDelete: 'restrict' }),
    ...timestamps,
  },
  (table) => [
    primaryKey({ columns: [table.projectId, table.skillId] }),
    index('project_skills_skill_id_index').on(table.skillId),
  ],
)
