import { updateSkillSchema } from '#shared/schemas/skill'
import { skillService } from '../../../services/skill'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const updateSkillDto = await validateBody(event, updateSkillSchema)
  const skill = await skillService.updateSkill(id, updateSkillDto)

  return apiSuccess(event, 'DATA_UPDATED', 'Skill updated', skill)
})
