import type { z } from 'zod'
import type { skillResponseSchema, skillSchema, updateSkillSchema } from '../schemas/skill'

export type CreateSkillDto = z.infer<typeof skillSchema>
export type UpdateSkillDto = z.infer<typeof updateSkillSchema>

export type SkillResponse = z.infer<typeof skillResponseSchema>
