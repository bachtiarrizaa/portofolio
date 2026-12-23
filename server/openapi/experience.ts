import { z } from 'zod'
import { experienceResponseSchema, experienceSchema } from '#shared/schemas/experience'
import { apiResponses, idParam, jsonBody, listQueryParams } from './helpers'

const tags = ['Experiences']
const security = [{ bearerAuth: [] }]

export const experiencePaths = {
  '/api/admin/experiences': {
    get: {
      tags,
      security,
      summary: 'List experiences',
      parameters: listQueryParams,
      responses: apiResponses(
        'LIST_DATA',
        z.array(experienceResponseSchema),
        ['UNAUTHENTICATED', 'TOKEN_EXPIRED', 'VALIDATION_FAILED'],
        { paginated: true },
      ),
    },
    post: {
      tags,
      security,
      summary: 'Create experience',
      requestBody: jsonBody(experienceSchema),
      responses: apiResponses('DATA_CREATED', experienceResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'CONFLICT',
        'VALIDATION_FAILED',
      ]),
    },
  },
  '/api/admin/experiences/{id}': {
    get: {
      tags,
      security,
      summary: 'Get experience',
      parameters: [idParam],
      responses: apiResponses('DETAIL_DATA', experienceResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
      ]),
    },
    put: {
      tags,
      security,
      summary: 'Update experience',
      parameters: [idParam],
      requestBody: jsonBody(experienceSchema),
      responses: apiResponses('DATA_UPDATED', experienceResponseSchema, [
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
      summary: 'Delete experience',
      parameters: [idParam],
      responses: apiResponses('DATA_DELETED', z.null(), [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
      ]),
    },
  },
}
