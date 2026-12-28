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
import { uploadService, type UploadService } from './upload'

const UNUSED_FILE_MAX_AGE_MS = 24 * 60 * 60 * 1000

export class CertificationService {
  constructor(
    private readonly certificationRepository: CertificationRepository,
    private readonly uploadService: UploadService,
  ) {}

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
    await this.ensureFileExists(createCertificationDto.credentialFile)

    return this.certificationRepository.create(createCertificationDto)
  }

  async updateCertification(
    id: string,
    updateCertificationDto: UpdateCertificationDto,
  ): Promise<CertificationResponse> {
    const previous = await this.getCertificationById(id)

    if (updateCertificationDto.credentialFile !== previous.credentialFile) {
      await this.ensureFileExists(updateCertificationDto.credentialFile)
      await this.releaseFile(previous.credentialFile)
    }

    const certification = await this.certificationRepository.update(id, updateCertificationDto)

    if (!certification) throw apiError('NOT_FOUND', 'Certification not found')

    return certification
  }

  async deleteCertification(id: string): Promise<void> {
    const deleted = await this.certificationRepository.delete(id)

    if (!deleted) throw apiError('NOT_FOUND', 'Certification not found')

    await this.releaseFile(deleted.credentialFile)
  }

  async deleteUnusedFiles(): Promise<void> {
    try {
      const paths = await this.uploadService.findCertificatesOlderThan(
        new Date(Date.now() - UNUSED_FILE_MAX_AGE_MS),
      )

      for (const path of paths) await this.deleteUnusedFile(path)
    } catch (error) {
      console.error('Failed to delete unused certificate files', error)
    }
  }

  private async ensureFileExists(path: string | null) {
    if (!path || (await this.uploadService.certificateExists(path))) return

    throw apiError('VALIDATION_FAILED', 'Validation failed', {
      credentialFile: ['Certificate file not found. Please upload it again.'],
    })
  }

  private async releaseFile(path: string | null) {
    if (path) await this.uploadService.touchCertificate(path)
  }

  private async deleteUnusedFile(path: string) {
    if (await this.certificationRepository.isCredentialFileUsed(path)) return

    await this.uploadService.deleteCertificate(path)
  }
}

export const certificationService = new CertificationService(certificationRepository, uploadService)
