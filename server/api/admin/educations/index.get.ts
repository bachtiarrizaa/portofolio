import { educationService } from '../../../services/education'

export default defineEventHandler(async (event) => {
  const educations = await educationService.getEducations()

  return apiSuccess(event, 'LIST_DATA', 'Educations retrieved', educations)
})
