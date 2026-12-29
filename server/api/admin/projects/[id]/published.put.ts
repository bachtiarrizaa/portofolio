import { projectPublishedSchema } from '#shared/schemas/project'
import { projectService } from '../../../../services/project'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const updateProjectPublishedDto = await validateBody(event, projectPublishedSchema)
  await projectService.updateProjectPublished(id, updateProjectPublishedDto)

  return apiSuccess(
    event,
    'DATA_UPDATED',
    updateProjectPublishedDto.isPublished ? 'Project published' : 'Project unpublished',
    null,
  )
})
