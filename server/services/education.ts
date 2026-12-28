import type { ListQuery, PaginationMeta } from '#shared/types/api'
import type {
  CreateEducationDto,
  EducationResponse,
  UpdateEducationDto,
} from '#shared/types/education'
import { type EducationRepository, educationRepository } from '../repositories/educations'

export class EducationService {
  constructor(private readonly educationRepository: EducationRepository) {}

  async getEducations(
    query: ListQuery,
  ): Promise<{ items: EducationResponse[]; meta: PaginationMeta }> {
    const { items, total } = await this.educationRepository.findAll(query)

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

  async getEducationById(id: string): Promise<EducationResponse> {
    const education = await this.educationRepository.findById(id)

    if (!education) throw apiError('NOT_FOUND', 'Education not found')

    return education
  }

  async createEducation(createEducationDto: CreateEducationDto): Promise<EducationResponse> {
    return this.educationRepository.create(createEducationDto)
  }

  async updateEducation(
    id: string,
    updateEducationDto: UpdateEducationDto,
  ): Promise<EducationResponse> {
    const education = await this.educationRepository.update(id, updateEducationDto)

    if (!education) throw apiError('NOT_FOUND', 'Education not found')

    return education
  }

  async deleteEducation(id: string): Promise<void> {
    const deleted = await this.educationRepository.delete(id)

    if (!deleted) throw apiError('NOT_FOUND', 'Education not found')
  }
}

export const educationService = new EducationService(educationRepository)
