import { count, desc, eq, ilike, or } from 'drizzle-orm'
import { educations } from '../db/schema/educations'
import type { ListQuery } from '#shared/types/api'
import type { CreateEducationDto, UpdateEducationDto } from '#shared/types/education'

const educationColumns = {
  id: educations.id,
  institution: educations.institution,
  degree: educations.degree,
  fieldOfStudy: educations.fieldOfStudy,
  description: educations.description,
  startedOn: educations.startedOn,
  endedOn: educations.endedOn,
  createdAt: educations.createdAt,
  updatedAt: educations.updatedAt,
}
export class EducationRepository {
  async findAll({ page, perPage, search }: ListQuery) {
    const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`
    const where = search
      ? or(
          ilike(educations.institution, pattern),
          ilike(educations.degree, pattern),
          ilike(educations.fieldOfStudy, pattern),
        )
      : undefined

    const [items, [result]] = await Promise.all([
      db
        .select(educationColumns)
        .from(educations)
        .where(where)
        .orderBy(desc(educations.startedOn), desc(educations.createdAt))
        .limit(perPage)
        .offset((page - 1) * perPage),
      db.select({ total: count() }).from(educations).where(where),
    ])

    return { items, total: result?.total ?? 0 }
  }

  async findById(id: string) {
    const [education] = await db
      .select(educationColumns)
      .from(educations)
      .where(eq(educations.id, id))
      .limit(1)

    return education ?? null
  }

  async create(createEducationDto: CreateEducationDto) {
    const [education] = await db
      .insert(educations)
      .values(createEducationDto)
      .returning(educationColumns)

    return education!
  }

  async update(id: string, updateEducationDto: UpdateEducationDto) {
    const [education] = await db
      .update(educations)
      .set(updateEducationDto)
      .where(eq(educations.id, id))
      .returning(educationColumns)

    return education ?? null
  }

  async delete(id: string) {
    const [education] = await db
      .delete(educations)
      .where(eq(educations.id, id))
      .returning({ id: educations.id })

    return education ?? null
  }
}

export const educationRepository = new EducationRepository()
