import { certificationSchema } from '#shared/schemas/certification'
import { certificationService } from '../../../services/certification'

export default defineEventHandler(async (event) => {
  const createCertificationDto = await validateBody(event, certificationSchema)
  const certification = await certificationService.createCertification(createCertificationDto)

  return apiSuccess(event, 'DATA_CREATED', 'Certification created', certification)
})
