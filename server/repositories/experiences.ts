import { count, desc, eq, ilike, or } from 'drizzle-orm'
import { experiences } from '../db/schema/experiences'
import type { ListQuery } from '#shared/types/api'
import type { CreateExperienceDto, UpdateExperienceDto } from '#shared/types/experience'

const experienceColumns = {
  id: experiences.id,
  company: experiences.company,
  position: experiences.position,
  location: experiences.location,
  description: experiences.description,
  startedOn: experiences.startedOn,
  endedOn: experiences.endedOn,
}

export class ExperienceRepository {
  async findPaginated({ page, perPage, search }: ListQuery) {
    const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`
    const where = search
      ? or(
          ilike(experiences.company, pattern),
          ilike(experiences.position, pattern),
          ilike(experiences.location, pattern),
        )
      : undefined

    const [items, [result]] = await Promise.all([
      db
        .select(experienceColumns)
        .from(experiences)
        .where(where)
        .orderBy(desc(experiences.startedOn), desc(experiences.createdAt))
        .limit(perPage)
        .offset((page - 1) * perPage),
      db.select({ total: count() }).from(experiences).where(where),
    ])

    return { items, total: result?.total ?? 0 }
  }

  async findById(id: string) {
    const [experience] = await db
      .select(experienceColumns)
      .from(experiences)
      .where(eq(experiences.id, id))
      .limit(1)

    return experience ?? null
  }

  async create(createExperienceDto: CreateExperienceDto) {
    const [experience] = await db
      .insert(experiences)
      .values(createExperienceDto)
      .returning(experienceColumns)

    return experience!
  }

  async update(id: string, updateExperienceDto: UpdateExperienceDto) {
    const [experience] = await db
      .update(experiences)
      .set(updateExperienceDto)
      .where(eq(experiences.id, id))
      .returning(experienceColumns)

    return experience ?? null
  }

  async delete(id: string) {
    const [experience] = await db
      .delete(experiences)
      .where(eq(experiences.id, id))
      .returning({ id: experiences.id })

    return experience ?? null
  }
}

export const experienceRepository = new ExperienceRepository()
