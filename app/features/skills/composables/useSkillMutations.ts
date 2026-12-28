import type { ApiSuccess } from '#shared/types/api'
import type { CreateSkillDto, SkillResponse, UpdateSkillDto } from '#shared/types/skill'

export function useSkillMutations() {
  const api = useApi()

  async function createSkill(body: CreateSkillDto) {
    return api<ApiSuccess<SkillResponse>>('/api/admin/skills', { method: 'POST', body })
  }

  async function updateSkill(id: string, body: UpdateSkillDto) {
    return api<ApiSuccess<SkillResponse>>(`/api/admin/skills/${id}`, { method: 'PUT', body })
  }

  async function deleteSkill(id: string) {
    return api<ApiSuccess<null>>(`/api/admin/skills/${id}`, { method: 'DELETE' })
  }

  return { createSkill, updateSkill, deleteSkill }
}
