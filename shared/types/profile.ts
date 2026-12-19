import type { z } from 'zod'
import type { profileMeResponseSchema } from '../schemas/profile'

export type ProfileMeResponse = z.infer<typeof profileMeResponseSchema>
