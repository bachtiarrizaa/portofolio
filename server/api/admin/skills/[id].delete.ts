import { skillService } from '../../../services/skill'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  await skillService.deleteSkill(id)

  return apiSuccess(event, 'DATA_DELETED', 'Skill deleted', null)
})
