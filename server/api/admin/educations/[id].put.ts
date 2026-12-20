import { educationSchema } from '#shared/schemas/education'
import { educationService } from '../../../services/education'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const updateEducationDto = await validateBody(event, educationSchema)
  const education = await educationService.updateEducation(id, updateEducationDto)

  return apiSuccess(event, 'DATA_UPDATED', 'Education updated', education)
})
