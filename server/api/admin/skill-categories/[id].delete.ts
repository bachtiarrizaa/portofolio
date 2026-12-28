import { skillCategoryService } from '../../../services/skill-category'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  await skillCategoryService.deleteSkillCategory(id)

  return apiSuccess(event, 'DATA_DELETED', 'Skill category deleted', null)
})
