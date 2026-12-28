import type { ApiSuccess } from '#shared/types/api'
import type {
  CreateSkillCategoryDto,
  MoveSkillCategoryDto,
  SkillCategoryResponse,
  UpdateSkillCategoryDto,
} from '#shared/types/skill-category'
import { useMockSkillApi } from '../mock-api'

export function useSkillCategoryMutations() {
  const api = useMockSkillApi()

  async function createCategory(body: CreateSkillCategoryDto) {
    return api<ApiSuccess<SkillCategoryResponse>>('/api/admin/skill-categories', {
      method: 'POST',
      body,
    })
  }

  async function updateCategory(id: string, body: UpdateSkillCategoryDto) {
    return api<ApiSuccess<SkillCategoryResponse>>(`/api/admin/skill-categories/${id}`, {
      method: 'PUT',
      body,
    })
  }

  async function moveCategory(id: string, body: MoveSkillCategoryDto) {
    return api<ApiSuccess<null>>(`/api/admin/skill-categories/${id}/move`, {
      method: 'PUT',
      body,
    })
  }

  async function deleteCategory(id: string) {
    return api<ApiSuccess<null>>(`/api/admin/skill-categories/${id}`, { method: 'DELETE' })
  }

  return { createCategory, updateCategory, moveCategory, deleteCategory }
}
