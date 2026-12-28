import { skillCategorySchema } from '#shared/schemas/skill-category'
import { skillCategoryService } from '../../../services/skill-category'

export default defineEventHandler(async (event) => {
  const createSkillCategoryDto = await validateBody(event, skillCategorySchema)
  const category = await skillCategoryService.createSkillCategory(createSkillCategoryDto)

  return apiSuccess(event, 'DATA_CREATED', 'Skill category created', category)
})
