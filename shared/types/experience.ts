import type { z } from 'zod'
import type { experienceResponseSchema, experienceSchema } from '../schemas/experience'

export type ExperienceDto = z.infer<typeof experienceSchema>

export type ExperienceResponse = z.infer<typeof experienceResponseSchema>
