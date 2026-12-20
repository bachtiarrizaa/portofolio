import { educationService } from '../../../services/education'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  await educationService.deleteEducation(id)

  return apiSuccess(event, 'DATA_DELETED', 'Education deleted', null)
})
