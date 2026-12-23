import { authService } from '../../services/auth'

export default defineEventHandler(async (event) => {
  const refreshToken = getRefreshCookie(event)

  if (!refreshToken) throw apiError('UNAUTHENTICATED', 'Authentication required')

  const result = await authService.refresh(refreshToken)

  if (!result) {
    clearRefreshCookie(event)
    throw apiError('TOKEN_EXPIRED', 'Session is no longer valid')
  }

  setRefreshCookie(event, result.refreshToken)

  return apiSuccess(event, 'SUCCESS', 'Token refreshed successful', result.authResponse)
})
