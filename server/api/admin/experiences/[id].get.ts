import { experienceService } from '../../../services/experience'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const experience = await experienceService.getExperience(id)

  if (!experience) throw apiError('NOT_FOUND', 'Experience not found')

  return apiSuccess(event, 'DETAIL_DATA', 'Experience retrieved', experience)
})
