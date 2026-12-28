import type { ListQuery, PaginationMeta } from '#shared/types/api'
import type {
  CertificationResponse,
  CreateCertificationDto,
  UpdateCertificationDto,
} from '#shared/types/certification'
import {
  certificationRepository,
  type CertificationRepository,
} from '../repositories/certifications'

export class CertificationService {
  constructor(private readonly certificationRepository: CertificationRepository) {}

  async getCertifications(
    query: ListQuery,
  ): Promise<{ items: CertificationResponse[]; meta: PaginationMeta }> {
    const { items, total } = await this.certificationRepository.findAll(query)

    return {
      items,
      meta: {
        page: query.page,
        perPage: query.perPage,
        total,
        totalPages: Math.ceil(total / query.perPage),
      },
    }
  }

  async getCertificationById(id: string): Promise<CertificationResponse> {
    const certification = await this.certificationRepository.findById(id)

    if (!certification) throw apiError('NOT_FOUND', 'Certification not found')

    return certification
  }

  async createCertification(
    createCertificationDto: CreateCertificationDto,
  ): Promise<CertificationResponse> {
    return this.certificationRepository.create(createCertificationDto)
  }

  async updateCertification(
    id: string,
    updateCertificationDto: UpdateCertificationDto,
  ): Promise<CertificationResponse> {
    const certification = await this.certificationRepository.update(id, updateCertificationDto)

    if (!certification) throw apiError('NOT_FOUND', 'Certification not found')

    return certification
  }

  async deleteCertification(id: string): Promise<void> {
    const deleted = await this.certificationRepository.delete(id)

    if (!deleted) throw apiError('NOT_FOUND', 'Certification not found')
  }
}

export const certificationService = new CertificationService(certificationRepository)
