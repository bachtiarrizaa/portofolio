import { and, asc, eq, inArray, ne, sql } from 'drizzle-orm'
import { skills } from '../db/schema/skills'
import type { CreateSkillDto, UpdateSkillDto } from '#shared/types/skill'

const skillColumns = {
  id: skills.id,
  name: skills.name,
}

export class SkillRepository {
  async findByCategoryIds(categoryIds: string[]) {
    if (!categoryIds.length) return []

    return db
      .select({ ...skillColumns, categoryId: skills.categoryId })
      .from(skills)
      .where(inArray(skills.categoryId, categoryIds))
      .orderBy(asc(skills.createdAt), asc(skills.id))
  }

  async isNameTaken(name: string, ignoredId?: string) {
    const [skill] = await db
      .select({ id: skills.id })
      .from(skills)
      .where(
        and(
          sql`lower(${skills.name}) = lower(${name})`,
          ignoredId ? ne(skills.id, ignoredId) : undefined,
        ),
      )
      .limit(1)

    return !!skill
  }

  async create(createSkillDto: CreateSkillDto) {
    const [skill] = await db.insert(skills).values(createSkillDto).returning(skillColumns)

    return skill!
  }

  async update(id: string, updateSkillDto: UpdateSkillDto) {
    const [skill] = await db
      .update(skills)
      .set(updateSkillDto)
      .where(eq(skills.id, id))
      .returning(skillColumns)

    return skill ?? null
  }

  async delete(id: string) {
    const [skill] = await db.delete(skills).where(eq(skills.id, id)).returning({ id: skills.id })

    return skill ?? null
  }
}

export const skillRepository = new SkillRepository()
