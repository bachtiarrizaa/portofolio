import type { H3Event } from 'h3'
import { authService } from '../services/auth'

export async function requireAuth(event: H3Event) {
  const [scheme, accessToken] = getHeader(event, 'authorization')?.split(' ') ?? []

  if (scheme?.toLowerCase() !== 'bearer' || !accessToken) {
    throw apiError('UNAUTHENTICATED', 'Authentication required')
  }

  const auth = await authService.authenticate(accessToken)

  if (!auth) throw apiError('TOKEN_EXPIRED', 'Session is no longer valid')

  return auth
}
