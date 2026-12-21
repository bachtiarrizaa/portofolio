import type { z } from 'zod'
import type { experienceResponseSchema, experienceSchema } from '../schemas/experience'

export type CreateExperienceDto = z.infer<typeof experienceSchema>
export type UpdateExperienceDto = CreateExperienceDto
export type ExperienceResponse = z.infer<typeof experienceResponseSchema>
