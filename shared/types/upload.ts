import type { z } from 'zod'
import type { uploadMimeTypes, uploadResponseSchema } from '../schemas/upload'

export type UploadExtension = keyof typeof uploadMimeTypes
export type UploadResponse = z.infer<typeof uploadResponseSchema>
