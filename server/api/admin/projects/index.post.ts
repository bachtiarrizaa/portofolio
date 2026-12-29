import { projectSchema } from '#shared/schemas/project'
import { projectService } from '../../../services/project'

export default defineEventHandler(async (event) => {
  const createProjectDto = await validateBody(event, projectSchema)
  const project = await projectService.createProject(createProjectDto)

  return apiSuccess(event, 'DATA_CREATED', 'Project created', project)
})
