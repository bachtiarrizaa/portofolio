import type z from 'zod'
import type { educationResponseSchema, educationSchema } from '../schemas/education'

export type EducationDto = z.infer<typeof educationSchema>
export type CreateEducationDto = z.infer<typeof educationSchema>
export type UpdateEducationDto = CreateEducationDto

export type EducationResponse = z.infer<typeof educationResponseSchema>
