import { certificationService } from '../../../services/certification'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  await certificationService.deleteCertification(id)

  return apiSuccess(event, 'DATA_DELETED', 'Certification deleted', null)
})
