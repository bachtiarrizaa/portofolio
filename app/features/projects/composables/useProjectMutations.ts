import type { ApiSuccess } from '#shared/types/api'
import type {
  CreateProjectDto,
  ProjectResponse,
  UpdateProjectDto,
  UpdateProjectFeaturedDto,
  UpdateProjectPublishedDto,
} from '#shared/types/project'
import { mockUploadImage, useMockProjectApi } from '../mock-api'

export function useProjectMutations() {
  const api = useMockProjectApi()

  async function getProject(id: string) {
    return api<ApiSuccess<ProjectResponse>>(`/api/admin/projects/${id}`)
  }

  async function uploadImage(file: File) {
    return mockUploadImage(file)
  }

  async function createProject(body: CreateProjectDto) {
    return api<ApiSuccess<ProjectResponse>>('/api/admin/projects', { method: 'POST', body })
  }

  async function updateProject(id: string, body: UpdateProjectDto) {
    return api<ApiSuccess<ProjectResponse>>(`/api/admin/projects/${id}`, { method: 'PUT', body })
  }

  async function deleteProject(id: string) {
    return api<ApiSuccess<null>>(`/api/admin/projects/${id}`, { method: 'DELETE' })
  }

  async function updateFeatured(id: string, body: UpdateProjectFeaturedDto) {
    return api<ApiSuccess<null>>(`/api/admin/projects/${id}/featured`, { method: 'PUT', body })
  }

  async function updatePublished(id: string, body: UpdateProjectPublishedDto) {
    return api<ApiSuccess<null>>(`/api/admin/projects/${id}/published`, { method: 'PUT', body })
  }

  return {
    getProject,
    uploadImage,
    createProject,
    updateProject,
    deleteProject,
    updateFeatured,
    updatePublished,
  }
}
