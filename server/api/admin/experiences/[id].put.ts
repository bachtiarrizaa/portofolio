import { experienceSchema } from '#shared/schemas/experience'
import { experienceService } from '../../../services/experience'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const experienceDto = await validateBody(event, experienceSchema)
  const experience = await experienceService.updateExperience(id, experienceDto)

  return apiSuccess(event, 'DATA_UPDATED', 'Experience updated', experience)
})
