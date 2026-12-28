import { skillCategoryService } from '~~/server/services/skill-category'
import { listQuerySchema } from '~~/shared/schemas/pagination'

export default defineEventHandler(async (event) => {
  const query = validateQuery(event, listQuerySchema)
  const { items, meta } = await skillCategoryService.getSkillCategories(query)

  return apiSuccess(event, 'LIST_DATA', 'Skill categories retrieved', items, meta)
})
