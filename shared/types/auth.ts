import type { z } from 'zod'
import type { authResponseSchema, loginSchema, refreshResponseSchema } from '../schemas/auth'

export type LoginDto = z.infer<typeof loginSchema>

export type AuthResponse = z.infer<typeof authResponseSchema>
export type RefreshResponse = z.infer<typeof refreshResponseSchema>
