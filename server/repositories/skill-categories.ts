import { and, asc, count, eq, ilike, inArray, ne, or, sql } from 'drizzle-orm'
import { skillCategories } from '../db/schema/skill-categories'
import { skills } from '../db/schema/skills'
import type { ListQuery } from '#shared/types/api'
import type {
  CreateSkillCategoryDto,
  MoveSkillCategoryDto,
  UpdateSkillCategoryDto,
} from '#shared/types/skill-category'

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
    const where = search
      ? or(
          ilike(skillCategories.name, pattern),
          inArray(
            skillCategories.id,
            db.select({ id: skills.categoryId }).from(skills).where(ilike(skills.name, pattern)),
          ),
        )
      : undefined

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

  async isNameTaken(name: string, ignoredId?: string) {
    const [category] = await db
      .select({ id: skillCategories.id })
      .from(skillCategories)
      .where(
        and(
          sql`lower(${skillCategories.name}) = lower(${name})`,
          ignoredId ? ne(skillCategories.id, ignoredId) : undefined,
        ),
      )
      .limit(1)

    return !!category
  }

  async create(createSkillCategoryDto: CreateSkillCategoryDto) {
    const [category] = await db
      .insert(skillCategories)
      .values({
        ...createSkillCategoryDto,
        sortOrder: sql`(select coalesce(max(${skillCategories.sortOrder}), -1) + 1 from ${skillCategories})`,
      })
      .returning(skillCategoryColumns)

    return category!
  }

  async update(id: string, updateSkillCategoryDto: UpdateSkillCategoryDto) {
    const [category] = await db
      .update(skillCategories)
      .set(updateSkillCategoryDto)
      .where(eq(skillCategories.id, id))
      .returning(skillCategoryColumns)

    return category ?? null
  }

  async move(id: string, { direction }: MoveSkillCategoryDto) {
    return db.transaction(async (tx) => {
      await tx.execute(sql`lock table ${skillCategories} in share row exclusive mode`)

      const categories = await tx
        .select({ id: skillCategories.id, sortOrder: skillCategories.sortOrder })
        .from(skillCategories)
        .orderBy(
          asc(skillCategories.sortOrder),
          asc(skillCategories.createdAt),
          asc(skillCategories.id),
        )

      const from = categories.findIndex((category) => category.id === id)
      if (from === -1) return false

      const to = direction === 'up' ? from - 1 : from + 1
      if (to < 0 || to >= categories.length) return true

      categories.splice(to, 0, ...categories.splice(from, 1))

      for (const [sortOrder, category] of categories.entries()) {
        if (category.sortOrder === sortOrder) continue

        await tx
          .update(skillCategories)
          .set({ sortOrder })
          .where(eq(skillCategories.id, category.id))
      }

      return true
    })
  }

  async delete(id: string) {
    const [category] = await db
      .delete(skillCategories)
      .where(eq(skillCategories.id, id))
      .returning({ id: skillCategories.id })

    return category ?? null
  }
}

export const skillCategoryRepository = new SkillCategoryRepository()
