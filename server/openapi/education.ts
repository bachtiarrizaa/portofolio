import { z } from 'zod'
import { educationResponseSchema, educationSchema } from '#shared/schemas/education'
import { apiResponses, idParam, jsonBody, listQueryParams } from './helpers'

const tags = ['Educations']
const security = [{ bearerAuth: [] }]

export const educationPaths = {
  '/api/admin/educations': {
    get: {
      tags,
      security,
      summary: 'List educations',
      parameters: listQueryParams,
      responses: apiResponses(
        'LIST_DATA',
        z.array(educationResponseSchema),
        ['UNAUTHENTICATED', 'TOKEN_EXPIRED', 'VALIDATION_FAILED'],
        { paginated: true },
      ),
    },
    post: {
      tags,
      security,
      summary: 'Create education',
      requestBody: jsonBody(educationSchema),
      responses: apiResponses('DATA_CREATED', educationResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'VALIDATION_FAILED',
      ]),
    },
  },
  '/api/admin/educations/{id}': {
    get: {
      tags,
      security,
      summary: 'Get education',
      parameters: [idParam],
      responses: apiResponses('DETAIL_DATA', educationResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
      ]),
    },
    put: {
      tags,
      security,
      summary: 'Update education',
      parameters: [idParam],
      requestBody: jsonBody(educationSchema),
      responses: apiResponses('DATA_UPDATED', educationResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
        'VALIDATION_FAILED',
      ]),
    },
    delete: {
      tags,
      security,
      summary: 'Delete education',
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
