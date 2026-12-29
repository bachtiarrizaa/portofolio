import { listQuerySchema } from '#shared/schemas/pagination'
import { projectService } from '../../../services/project'

export default defineEventHandler(async (event) => {
  const query = validateQuery(event, listQuerySchema)
  const { items, meta } = await projectService.getProjects(query)

  return apiSuccess(event, 'LIST_DATA', 'Projects retrieved', items, meta)
})
