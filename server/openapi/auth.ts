import { z } from 'zod'
import { authResponseSchema, loginSchema, refreshResponseSchema } from '#shared/schemas/auth'
import { apiResponses, jsonBody } from './helpers'

export const authPaths = {
  '/api/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Login',
      description:
        'Returns the access token and sets the `refresh_token` and `device_token` cookies. Browsers with a valid `device_token` have their own attempt limit instead of the shared limit per email.',
      requestBody: jsonBody(loginSchema),
      responses: apiResponses('SUCCESS', authResponseSchema, [
        'MALFORMED_REQUEST',
        'INVALID_CREDENTIALS',
        'VALIDATION_FAILED',
        'RATE_LIMITED',
      ]),
    },
  },
  '/api/auth/refresh': {
    post: {
      tags: ['Auth'],
      summary: 'Refresh tokens',
      description:
        'Reads the `refresh_token` cookie and replaces it, then returns a new access token. An old token can be reused for 10 seconds after it was replaced; reusing it later revokes every session of the user.',
      responses: apiResponses('SUCCESS', refreshResponseSchema, [
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
      ]),
    },
  },
  '/api/auth/logout': {
    post: {
      tags: ['Auth'],
      summary: 'Logout',
      description:
        'Revokes the session, so its access and refresh tokens stop working immediately.',
      security: [{ bearerAuth: [] }],
      responses: apiResponses('SUCCESS', z.null(), ['UNAUTHENTICATED', 'TOKEN_EXPIRED']),
    },
  },
}
