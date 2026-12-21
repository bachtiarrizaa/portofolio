import { certificationService } from '../../../services/certification'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const certification = await certificationService.getCertificationById(id)

  return apiSuccess(event, 'DETAIL_DATA', 'Certification retrieved', certification)
})
