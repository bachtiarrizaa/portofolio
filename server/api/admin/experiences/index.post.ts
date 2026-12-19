import { experienceSchema } from '#shared/schemas/experience'
import { experienceService } from '../../../services/experience'

export default defineEventHandler(async (event) => {
  const experienceDto = await validateBody(event, experienceSchema)
  const experience = await experienceService.createExperience(experienceDto)

  return apiSuccess(event, 'DATA_CREATED', 'Experience created', experience)
})
