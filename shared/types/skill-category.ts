import type { z } from 'zod'
import type {
  skillCategoryMoveSchema,
  skillCategoryResponseSchema,
  skillCategorySchema,
} from '../schemas/skill-category'

export type CreateSkillCategoryDto = z.infer<typeof skillCategorySchema>
export type UpdateSkillCategoryDto = CreateSkillCategoryDto
export type MoveSkillCategoryDto = z.infer<typeof skillCategoryMoveSchema>

export type SkillCategoryResponse = z.infer<typeof skillCategoryResponseSchema>
