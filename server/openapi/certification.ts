import { z } from 'zod'
import { certificationResponseSchema, certificationSchema } from '#shared/schemas/certification'
import { apiResponses, idParam, jsonBody, listQueryParams } from './helpers'

const tags = ['Certifications']
const security = [{ bearerAuth: [] }]

export const certificationPaths = {
  '/api/admin/certifications': {
    get: {
      tags,
      security,
      summary: 'List certifications',
      parameters: listQueryParams,
      responses: apiResponses(
        'LIST_DATA',
        z.array(certificationResponseSchema),
        ['UNAUTHENTICATED', 'TOKEN_EXPIRED', 'VALIDATION_FAILED'],
        { paginated: true },
      ),
    },
    post: {
      tags,
      security,
      summary: 'Create certification',
      requestBody: jsonBody(certificationSchema),
      responses: apiResponses('DATA_CREATED', certificationResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'VALIDATION_FAILED',
      ]),
    },
  },
  '/api/admin/certifications/{id}': {
    get: {
      tags,
      security,
      summary: 'Get certification',
      parameters: [idParam],
      responses: apiResponses('DETAIL_DATA', certificationResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
      ]),
    },
    put: {
      tags,
      security,
      summary: 'Update certification',
      parameters: [idParam],
      requestBody: jsonBody(certificationSchema),
      responses: apiResponses('DATA_UPDATED', certificationResponseSchema, [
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
      summary: 'Delete certification',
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
