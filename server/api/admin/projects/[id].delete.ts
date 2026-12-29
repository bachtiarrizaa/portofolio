import { projectService } from '../../../services/project'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  await projectService.deleteProject(id)

  return apiSuccess(event, 'DATA_DELETED', 'Project deleted', null)
})
