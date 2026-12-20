import { educationService } from '~~/server/services/education'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const education = await educationService.getEducationById(id)

  return apiSuccess(event, 'DETAIL_DATA', 'Education retrieved', education)
})
