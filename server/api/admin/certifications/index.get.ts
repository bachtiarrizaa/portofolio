import { listQuerySchema } from '#shared/schemas/pagination'
import { certificationService } from '../../../services/certification'

export default defineEventHandler(async (event) => {
  const query = validateQuery(event, listQuerySchema)
  const { items, meta } = await certificationService.getCertifications(query)

  return apiSuccess(event, 'LIST_DATA', 'Certifications retrieved', items, meta)
})
