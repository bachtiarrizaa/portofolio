import { experienceService } from '../../../services/experience'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const experience = await experienceService.getExperienceById(id)

  return apiSuccess(event, 'DETAIL_DATA', 'Experience retrieved', experience)
})
