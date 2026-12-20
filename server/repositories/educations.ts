import { desc, eq } from 'drizzle-orm'
import { educations } from '../db/schema/educations'
import type { CreateEducationDto, UpdateEducationDto } from '~~/shared/types/education'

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
  async findAll() {
    return db
      .select(educationColumns)
      .from(educations)
      .orderBy(desc(educations.startedOn), desc(educations.createdAt))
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

export const educationsRepository = new EducationRepository()
