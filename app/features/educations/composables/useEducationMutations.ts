import type { ApiSuccess } from '#shared/types/api'
import type {
  CreateEducationDto,
  EducationResponse,
  UpdateEducationDto,
} from '#shared/types/education'

export function useEducationMutations() {
  const api = useApi()

  async function createEducation(body: CreateEducationDto) {
    return api<ApiSuccess<EducationResponse>>('/api/admin/educations', {
      method: 'POST',
      body,
    })
  }

  async function updateEducation(id: string, body: UpdateEducationDto) {
    return api<ApiSuccess<EducationResponse>>(`/api/admin/educations/${id}`, {
      method: 'PUT',
      body,
    })
  }

  async function deleteEducation(id: string) {
    return api<ApiSuccess<null>>(`/api/admin/educations/${id}`, {
      method: 'DELETE',
    })
  }

  return { createEducation, updateEducation, deleteEducation }
}
