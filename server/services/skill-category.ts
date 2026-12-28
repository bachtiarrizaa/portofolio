import {
  skillCategoryRepository,
  type SkillCategoryRepository,
} from '../repositories/skill-categories'
import type { ListQuery, PaginationMeta } from '#shared/types/api'
import type {
  CreateSkillCategoryDto,
  MoveSkillCategoryDto,
  SkillCategoryResponse,
  UpdateSkillCategoryDto,
} from '#shared/types/skill-category'

export class SkillCategoryService {
  constructor(private readonly skillCategoryRepository: SkillCategoryRepository) {}

  async getSkillCategories(
    query: ListQuery,
  ): Promise<{ items: SkillCategoryResponse[]; meta: PaginationMeta }> {
    const { items, total } = await this.skillCategoryRepository.findAll(query)

    return {
      items: items.map((item) => ({ ...item, skills: [] })),
      meta: {
        page: query.page,
        perPage: query.perPage,
        total,
        totalPages: Math.ceil(total / query.perPage),
      },
    }
  }

  async createSkillCategory(
    createSkillCategoryDto: CreateSkillCategoryDto,
  ): Promise<SkillCategoryResponse> {
    await this.ensureNameAvailable(createSkillCategoryDto.name)

    const category = await this.skillCategoryRepository.create(createSkillCategoryDto)

    return { ...category, skills: [] }
  }

  async updateSkillCategory(
    id: string,
    updateSkillCategoryDto: UpdateSkillCategoryDto,
  ): Promise<SkillCategoryResponse> {
    await this.ensureNameAvailable(updateSkillCategoryDto.name, id)

    const category = await this.skillCategoryRepository.update(id, updateSkillCategoryDto)

    if (!category) throw apiError('NOT_FOUND', 'Skill category not found')

    return { ...category, skills: [] }
  }

  async moveSkillCategory(id: string, moveSkillCategoryDto: MoveSkillCategoryDto): Promise<void> {
    const moved = await this.skillCategoryRepository.move(id, moveSkillCategoryDto)

    if (!moved) throw apiError('NOT_FOUND', 'Skill category not found')
  }

  async deleteSkillCategory(id: string): Promise<void> {
    const deleted = await this.skillCategoryRepository.delete(id)

    if (!deleted) throw apiError('NOT_FOUND', 'Skill category not found')
  }

  private async ensureNameAvailable(name: string, ignoredId?: string) {
    if (await this.skillCategoryRepository.isNameTaken(name, ignoredId)) {
      throw apiError('CONFLICT', 'Category already exists', { name: ['Category already exists'] })
    }
  }
}

export const skillCategoryService = new SkillCategoryService(skillCategoryRepository)
