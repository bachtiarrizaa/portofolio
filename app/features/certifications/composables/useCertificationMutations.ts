import type { ApiSuccess } from '#shared/types/api'
import type {
  CreateCertificationDto,
  CertificationResponse,
  UpdateCertificationDto,
} from '#shared/types/certification'

export function useCertificationMutations() {
  const api = useApi()

  async function createCertification(body: CreateCertificationDto) {
    return api<ApiSuccess<CertificationResponse>>('/api/admin/certifications', {
      method: 'POST',
      body,
    })
  }

  async function updateCertification(id: string, body: UpdateCertificationDto) {
    return api<ApiSuccess<CertificationResponse>>(`/api/admin/certifications/${id}`, {
      method: 'PUT',
      body,
    })
  }

  async function deleteCertification(id: string) {
    return api<ApiSuccess<null>>(`/api/admin/certifications/${id}`, {
      method: 'DELETE',
    })
  }

  return { createCertification, updateCertification, deleteCertification }
}
