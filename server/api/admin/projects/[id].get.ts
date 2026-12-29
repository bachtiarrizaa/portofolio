import { projectService } from '../../../services/project'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const project = await projectService.getProjectById(id)

  return apiSuccess(event, 'DETAIL_DATA', 'Project retrieved', project)
})
