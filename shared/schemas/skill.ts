import { z } from 'zod'

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required').max(100),
  categoryId: z.uuid('Category is required'),
})

export const updateSkillSchema = skillSchema.pick({ name: true })

export const skillResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
})
