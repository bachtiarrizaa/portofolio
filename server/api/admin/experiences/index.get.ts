import { experienceService } from '../../../services/experience'

export default defineEventHandler(async (event) => {
  const experiences = await experienceService.getExperiences()

  return apiSuccess(event, 'LIST_DATA', 'Experiences retrieved', experiences)
})
