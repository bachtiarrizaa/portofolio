import { projectSchema } from '#shared/schemas/project'
import { projectService } from '../../../services/project'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const updateProjectDto = await validateBody(event, projectSchema)
  const project = await projectService.updateProject(id, updateProjectDto)

  return apiSuccess(event, 'DATA_UPDATED', 'Project updated', project)
})
