import { profileMeResponseSchema } from '#shared/schemas/profile'
import { apiResponses } from './helpers'

export const profilePaths = {
  '/api/profile/me': {
    get: {
      tags: ['Profile'],
      summary: 'Current user',
      description: 'Returns the user who owns the access token.',
      security: [{ bearerAuth: [] }],
      responses: apiResponses('DETAIL_DATA', profileMeResponseSchema, [
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
      ]),
    },
  },
}
