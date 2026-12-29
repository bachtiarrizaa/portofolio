import { z } from 'zod'
import { skillResponseSchema, skillSchema, updateSkillSchema } from '#shared/schemas/skill'
import { apiResponses, idParam, jsonBody } from './helpers'

const tags = ['Skills']
const security = [{ bearerAuth: [] }]

export const skillPaths = {
  '/api/admin/skills': {
    post: {
      tags,
      security,
      summary: 'Create skill',
      requestBody: jsonBody(skillSchema),
      responses: apiResponses('DATA_CREATED', skillResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
        'CONFLICT',
        'VALIDATION_FAILED',
      ]),
    },
  },
  '/api/admin/skills/{id}': {
    put: {
      tags,
      security,
      summary: 'Update skill',
      parameters: [idParam],
      requestBody: jsonBody(updateSkillSchema),
      responses: apiResponses('DATA_UPDATED', skillResponseSchema, [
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
      summary: 'Delete skill',
      parameters: [idParam],
      responses: apiResponses('DATA_DELETED', z.null(), [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
        'SKILL_IN_USE',
      ]),
    },
  },
}
