import type {
  CreateExperienceDto,
  ExperienceResponse,
  UpdateExperienceDto,
} from '#shared/types/experience'
import { experienceRepository, type ExperienceRepository } from '../repositories/experiences'

export class ExperienceService {
  constructor(private readonly experienceRepository: ExperienceRepository) {}

  async getExperiences(): Promise<ExperienceResponse[]> {
    return this.experienceRepository.findAll()
  }

  async getExperienceById(id: string): Promise<ExperienceResponse> {
    const experience = await this.experienceRepository.findById(id)

    if (!experience) throw apiError('NOT_FOUND', 'Experience not found')

    return experience
  }

  async createExperience(createExperienceDto: CreateExperienceDto): Promise<ExperienceResponse> {
    return this.experienceRepository.create(createExperienceDto)
  }

  async updateExperience(
    id: string,
    updateExperienceDto: UpdateExperienceDto,
  ): Promise<ExperienceResponse> {
    const experience = await this.experienceRepository.update(id, updateExperienceDto)

    if (!experience) throw apiError('NOT_FOUND', 'Experience not found')

    return experience
  }

  async deleteExperience(id: string): Promise<void> {
    const deleted = await this.experienceRepository.delete(id)

    if (!deleted) throw apiError('NOT_FOUND', 'Experience not found')
  }
}

export const experienceService = new ExperienceService(experienceRepository)
