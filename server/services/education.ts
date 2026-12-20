import type {
  CreateEducationDto,
  EducationResponse,
  UpdateEducationDto,
} from '~~/shared/types/education'
import { type EducationRepository, educationsRepository } from '../repositories/educations'

export class EducationService {
  constructor(private readonly educationRepository: EducationRepository) {}

  async getEducations(): Promise<EducationResponse[]> {
    return this.educationRepository.findAll()
  }

  async getEducationById(id: string): Promise<EducationResponse | null> {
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
    await this.getEducationById(id)

    const education = await this.educationRepository.update(id, updateEducationDto)

    if (!education) throw apiError('NOT_FOUND', 'Education not found')

    return education
  }

  async deleteEducation(id: string): Promise<void> {
    const deleted = await this.educationRepository.delete(id)

    if (!deleted) throw apiError('NOT_FOUND', 'Education not found')
  }
}

export const educationService = new EducationService(educationsRepository)
