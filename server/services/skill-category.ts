import {
  skillCategoryRepository,
  type SkillCategoryRepository,
} from '../repositories/skill-categories'
import type { ListQuery, PaginationMeta } from '#shared/types/api'
import type { SkillCategoryResponse } from '#shared/types/skill-category'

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
}

export const skillCategoryService = new SkillCategoryService(skillCategoryRepository)
