import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Invalid email format').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
})

export const authUserSchema = z.object({
  id: z.uuid(),
  email: z.email(),
})

export const refreshResponseSchema = z.object({
  accessToken: z.jwt(),
})

export const authResponseSchema = refreshResponseSchema.extend({
  user: authUserSchema,
})
