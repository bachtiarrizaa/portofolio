import { projectFeaturedSchema } from '#shared/schemas/project'
import { projectService } from '../../../../services/project'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const updateProjectFeaturedDto = await validateBody(event, projectFeaturedSchema)
  await projectService.updateProjectFeatured(id, updateProjectFeaturedDto)

  return apiSuccess(
    event,
    'DATA_UPDATED',
    updateProjectFeaturedDto.isFeatured ? 'Project featured' : 'Project unfeatured',
    null,
  )
})
