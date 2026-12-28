import { skillSchema } from '#shared/schemas/skill'
import { skillService } from '../../../services/skill'

export default defineEventHandler(async (event) => {
  const createSkillDto = await validateBody(event, skillSchema)
  const skill = await skillService.createSkill(createSkillDto)

  return apiSuccess(event, 'DATA_CREATED', 'Skill created', skill)
})
