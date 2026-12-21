import { experienceService } from '../../../services/experience'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  await experienceService.deleteExperience(id)

  return apiSuccess(event, 'DATA_DELETED', 'Experience deleted', null)
})
