import { z } from 'zod'

export const uploadMimeTypes = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
} as const

export const certificatePathSchema = z
  .string()
  .regex(
    /^\/uploads\/certificates\/[0-9a-f-]{36}\.(pdf|jpg|png|webp)$/,
    'Certificate file must be an uploaded file',
  )

export const uploadResponseSchema = z.object({
  path: z.string(),
})
