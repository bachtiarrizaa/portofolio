import { listQuerySchema } from '#shared/schemas/pagination'
import { experienceService } from '../../../services/experience'

export default defineEventHandler(async (event) => {
  const query = validateQuery(event, listQuerySchema)
  const { items, meta } = await experienceService.getExperiences(query)

  return apiSuccess(event, 'LIST_DATA', 'Experiences retrieved', items, meta)
})
