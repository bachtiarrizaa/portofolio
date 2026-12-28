import { z } from 'zod'
import { skillCategoryResponseSchema } from '#shared/schemas/skill-category'
import { apiResponses, listQueryParams } from './helpers'

const tags = ['Skill Categories']
const security = [{ bearerAuth: [] }]

const skillCategoryListItemSchema = skillCategoryResponseSchema.extend({
  sortOrder: z.int(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const skillCategoryPaths = {
  '/api/admin/skill-categories': {
    get: {
      tags,
      security,
      summary: 'List skill categories',
      parameters: listQueryParams,
      responses: apiResponses(
        'LIST_DATA',
        z.array(skillCategoryListItemSchema),
        ['UNAUTHENTICATED', 'TOKEN_EXPIRED', 'VALIDATION_FAILED'],
        { paginated: true },
      ),
    },
  },
}
