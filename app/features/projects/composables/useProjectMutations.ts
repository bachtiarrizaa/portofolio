import type { ApiSuccess } from '#shared/types/api'
import type { UpdateProjectFeaturedDto, UpdateProjectPublishedDto } from '#shared/types/project'
import { useMockProjectApi } from '../mock-api'

export function useProjectMutations() {
  const api = useMockProjectApi()

  async function updateFeatured(id: string, body: UpdateProjectFeaturedDto) {
    return api<ApiSuccess<null>>(`/api/admin/projects/${id}/featured`, { method: 'PUT', body })
  }

  async function updatePublished(id: string, body: UpdateProjectPublishedDto) {
    return api<ApiSuccess<null>>(`/api/admin/projects/${id}/published`, { method: 'PUT', body })
  }

  return { updateFeatured, updatePublished }
}
