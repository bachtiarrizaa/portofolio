import { educationSchema } from '#shared/schemas/education'
import { educationService } from '../../../services/education'

export default defineEventHandler(async (event) => {
  const createEducationDto = await validateBody(event, educationSchema)
  const education = await educationService.createEducation(createEducationDto)

  return apiSuccess(event, 'DATA_CREATED', 'Education created', education)
})
