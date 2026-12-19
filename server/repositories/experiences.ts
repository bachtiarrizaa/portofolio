import { desc, eq } from 'drizzle-orm'
import type { ExperienceDto } from '#shared/types/experience'
import { experiences } from '../db/schema/experiences'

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

  async create(experienceDto: ExperienceDto) {
    const [experience] = await db
      .insert(experiences)
      .values(experienceDto)
      .returning(experienceColumns)

    return experience!
  }

  async update(id: string, experienceDto: ExperienceDto) {
    const [experience] = await db
      .update(experiences)
      .set(experienceDto)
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
