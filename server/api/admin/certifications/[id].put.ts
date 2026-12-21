import { certificationSchema } from '#shared/schemas/certification'
import { certificationService } from '../../../services/certification'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const updateCertificationDto = await validateBody(event, certificationSchema)
  const certification = await certificationService.updateCertification(id, updateCertificationDto)

  return apiSuccess(event, 'DATA_UPDATED', 'Certification updated', certification)
})
