import type { z } from 'zod'
import type { certificationResponseSchema, certificationSchema } from '../schemas/certification'

export type CreateCertificationDto = z.infer<typeof certificationSchema>
export type UpdateCertificationDto = CreateCertificationDto

export type CertificationResponse = z.infer<typeof certificationResponseSchema>
