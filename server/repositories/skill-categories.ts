import { asc, count, ilike, or } from 'drizzle-orm'
import type { ListQuery } from '~~/shared/types/api'
import { skillCategories } from '../db/schema/skill-categories'

const skillCategoryColumns = {
  id: skillCategories.id,
  name: skillCategories.name,
  sortOrder: skillCategories.sortOrder,
  createdAt: skillCategories.createdAt,
  updatedAt: skillCategories.updatedAt,
}

export class SkillCategoryRepository {
  async findAll({ page, perPage, search }: ListQuery) {
    const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`
    const where = search ? ilike(skillCategories.name, pattern) : undefined

    const [items, [result]] = await Promise.all([
      db
        .select(skillCategoryColumns)
        .from(skillCategories)
        .where(where)
        .orderBy(
          asc(skillCategories.sortOrder),
          asc(skillCategories.createdAt),
          asc(skillCategories.id),
        )
        .limit(perPage)
        .offset((page - 1) * perPage),
      db.select({ total: count() }).from(skillCategories).where(where),
    ])

    return { items, total: result?.total ?? 0 }
  }
}

export const skillCategoryRepository = new SkillCategoryRepository()
