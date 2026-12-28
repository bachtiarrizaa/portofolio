import { skillCategorySchema } from '#shared/schemas/skill-category'
import { skillCategoryService } from '../../../services/skill-category'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const updateSkillCategoryDto = await validateBody(event, skillCategorySchema)
  const category = await skillCategoryService.updateSkillCategory(id, updateSkillCategoryDto)

  return apiSuccess(event, 'DATA_UPDATED', 'Skill category updated', category)
})
