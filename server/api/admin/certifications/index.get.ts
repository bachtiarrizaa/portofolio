import { certificationService } from '../../../services/certification'

export default defineEventHandler(async (event) => {
  const certifications = await certificationService.getCertifications()

  return apiSuccess(event, 'LIST_DATA', 'Certifications retrieved', certifications)
})
