import { skillCategoryMoveSchema } from '#shared/schemas/skill-category'
import { skillCategoryService } from '../../../../services/skill-category'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const moveSkillCategoryDto = await validateBody(event, skillCategoryMoveSchema)
  await skillCategoryService.moveSkillCategory(id, moveSkillCategoryDto)

  return apiSuccess(event, 'DATA_UPDATED', 'Category order updated', null)
})
