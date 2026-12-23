import type { ApiSuccess } from '#shared/types/api'
import type { CreateExperienceDto, ExperienceResponse } from '#shared/types/experience'

export function useExperienceMutations() {
  const api = useApi()

  async function createExperience(body: CreateExperienceDto) {
    return api<ApiSuccess<ExperienceResponse>>('/api/admin/experiences', {
      method: 'POST',
      body,
    })
  }

  async function updateExperience(id: string, body: CreateExperienceDto) {
    return api<ApiSuccess<ExperienceResponse>>(`/api/admin/experiences/${id}`, {
      method: 'PUT',
      body,
    })
  }

  async function deleteExperience(id: string) {
    return api<ApiSuccess<null>>(`/api/admin/experiences/${id}`, {
      method: 'DELETE',
    })
  }

  return { createExperience, updateExperience, deleteExperience }
}
