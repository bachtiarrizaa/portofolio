import { desc, eq } from 'drizzle-orm'
import { experiences } from '../db/schema/experiences'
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
  async findAll() {
    return db
      .select(experienceColumns)
      .from(experiences)
      .orderBy(desc(experiences.startedOn), desc(experiences.createdAt))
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
