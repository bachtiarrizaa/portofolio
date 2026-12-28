import { listQuerySchema } from '#shared/schemas/pagination'
import { educationService } from '../../../services/education'

export default defineEventHandler(async (event) => {
  const query = validateQuery(event, listQuerySchema)
  const { items, meta } = await educationService.getEducations(query)

  return apiSuccess(event, 'LIST_DATA', 'Educations retrieved', items, meta)
})
