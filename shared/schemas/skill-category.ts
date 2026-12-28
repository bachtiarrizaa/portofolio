import { z } from 'zod'
import { skillResponseSchema } from './skill'

export const skillCategorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(100),
})

export const skillCategoryMoveSchema = z.object({
  direction: z.enum(['up', 'down']),
})

export const skillCategoryResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  skills: z.array(skillResponseSchema),
})
