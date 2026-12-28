import { z } from 'zod'
import {
  skillCategoryMoveSchema,
  skillCategoryResponseSchema,
  skillCategorySchema,
} from '#shared/schemas/skill-category'
import { apiResponses, idParam, jsonBody, listQueryParams } from './helpers'

const tags = ['Skill Categories']
const security = [{ bearerAuth: [] }]

const skillCategoryItemSchema = skillCategoryResponseSchema.extend({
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
        z.array(skillCategoryItemSchema),
        ['UNAUTHENTICATED', 'TOKEN_EXPIRED', 'VALIDATION_FAILED'],
        { paginated: true },
      ),
    },
    post: {
      tags,
      security,
      summary: 'Create skill category',
      requestBody: jsonBody(skillCategorySchema),
      responses: apiResponses('DATA_CREATED', skillCategoryItemSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'CONFLICT',
        'VALIDATION_FAILED',
      ]),
    },
  },
  '/api/admin/skill-categories/{id}': {
    put: {
      tags,
      security,
      summary: 'Update skill category',
      parameters: [idParam],
      requestBody: jsonBody(skillCategorySchema),
      responses: apiResponses('DATA_UPDATED', skillCategoryItemSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
        'CONFLICT',
        'VALIDATION_FAILED',
      ]),
    },
    delete: {
      tags,
      security,
      summary: 'Delete skill category',
      parameters: [idParam],
      responses: apiResponses('DATA_DELETED', z.null(), [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
        'SKILL_CATEGORY_IN_USE',
      ]),
    },
  },
  '/api/admin/skill-categories/{id}/move': {
    put: {
      tags,
      security,
      summary: 'Move skill category up or down',
      parameters: [idParam],
      requestBody: jsonBody(skillCategoryMoveSchema),
      responses: apiResponses('DATA_UPDATED', z.null(), [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
        'VALIDATION_FAILED',
      ]),
    },
  },
}
