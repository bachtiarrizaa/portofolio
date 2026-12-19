import type { ExperienceDto, ExperienceResponse } from '#shared/types/experience'
import { experienceRepository, type ExperienceRepository } from '../repositories/experiences'

export class ExperienceService {
  constructor(private readonly experienceRepository: ExperienceRepository) {}

  async getExperiences(): Promise<ExperienceResponse[]> {
    return this.experienceRepository.findAll()
  }

  async getExperience(id: string): Promise<ExperienceResponse | null> {
    return this.experienceRepository.findById(id)
  }

  async createExperience(experienceDto: ExperienceDto): Promise<ExperienceResponse> {
    return this.experienceRepository.create(experienceDto)
  }

  async updateExperience(
    id: string,
    experienceDto: ExperienceDto,
  ): Promise<ExperienceResponse | null> {
    return this.experienceRepository.update(id, experienceDto)
  }

  async deleteExperience(id: string): Promise<boolean> {
    const deleted = await this.experienceRepository.delete(id)

    return deleted !== null
  }
}

export const experienceService = new ExperienceService(experienceRepository)
