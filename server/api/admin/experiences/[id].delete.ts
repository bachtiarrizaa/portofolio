import { experienceService } from '../../../services/experience'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const deleted = await experienceService.deleteExperience(id)

  if (!deleted) throw apiError('NOT_FOUND', 'Experience not found')

  return apiSuccess(event, 'DATA_DELETED', 'Experience deleted', null)
})
