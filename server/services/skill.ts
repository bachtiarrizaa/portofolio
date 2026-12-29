import { skillRepository, type SkillRepository } from '../repositories/skills'
import type { CreateSkillDto, SkillResponse, UpdateSkillDto } from '#shared/types/skill'

export class SkillService {
  constructor(private readonly skillRepository: SkillRepository) {}

  async createSkill(createSkillDto: CreateSkillDto): Promise<SkillResponse> {
    await this.ensureNameAvailable(createSkillDto.name)

    try {
      return await this.skillRepository.create(createSkillDto)
    } catch (error) {
      if (isForeignKeyViolation(error)) throw apiError('NOT_FOUND', 'Skill category not found')

      throw error
    }
  }

  async updateSkill(id: string, updateSkillDto: UpdateSkillDto): Promise<SkillResponse> {
    await this.ensureNameAvailable(updateSkillDto.name, id)

    const skill = await this.skillRepository.update(id, updateSkillDto)

    if (!skill) throw apiError('NOT_FOUND', 'Skill not found')

    return skill
  }

  async deleteSkill(id: string): Promise<void> {
    try {
      const deleted = await this.skillRepository.delete(id)

      if (!deleted) throw apiError('NOT_FOUND', 'Skill not found')
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw apiError('SKILL_IN_USE', 'Remove this skill from its projects first')
      }

      throw error
    }
  }

  private async ensureNameAvailable(name: string, ignoredId?: string) {
    if (await this.skillRepository.isNameTaken(name, ignoredId)) {
      throw apiError('CONFLICT', 'Skill already exists', { name: ['Skill already exists'] })
    }
  }
}

export const skillService = new SkillService(skillRepository)
