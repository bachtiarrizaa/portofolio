import { z } from 'zod'
import {
  projectFeaturedSchema,
  projectListItemSchema,
  projectPublishedSchema,
  projectResponseSchema,
  projectSchema,
} from '#shared/schemas/project'
import { apiResponses, idParam, jsonBody, listQueryParams } from './helpers'

const tags = ['Projects']
const security = [{ bearerAuth: [] }]

export const projectPaths = {
  '/api/admin/projects': {
    get: {
      tags,
      security,
      summary: 'List projects',
      parameters: listQueryParams,
      responses: apiResponses(
        'LIST_DATA',
        z.array(projectListItemSchema),
        ['UNAUTHENTICATED', 'TOKEN_EXPIRED', 'VALIDATION_FAILED'],
        { paginated: true },
      ),
    },
    post: {
      tags,
      security,
      summary: 'Create project',
      requestBody: jsonBody(projectSchema),
      responses: apiResponses('DATA_CREATED', projectResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'CONFLICT',
        'VALIDATION_FAILED',
      ]),
    },
  },
  '/api/admin/projects/{id}': {
    get: {
      tags,
      security,
      summary: 'Get project',
      parameters: [idParam],
      responses: apiResponses('DETAIL_DATA', projectResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
      ]),
    },
    put: {
      tags,
      security,
      summary: 'Update project',
      parameters: [idParam],
      requestBody: jsonBody(projectSchema),
      responses: apiResponses('DATA_UPDATED', projectResponseSchema, [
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
      summary: 'Delete project',
      parameters: [idParam],
      responses: apiResponses('DATA_DELETED', z.null(), [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
      ]),
    },
  },
  '/api/admin/projects/{id}/featured': {
    put: {
      tags,
      security,
      summary: 'Update project featured status',
      parameters: [idParam],
      requestBody: jsonBody(projectFeaturedSchema),
      responses: apiResponses('DATA_UPDATED', z.null(), [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'NOT_FOUND',
        'VALIDATION_FAILED',
      ]),
    },
  },
  '/api/admin/projects/{id}/published': {
    put: {
      tags,
      security,
      summary: 'Update project published status',
      parameters: [idParam],
      requestBody: jsonBody(projectPublishedSchema),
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
