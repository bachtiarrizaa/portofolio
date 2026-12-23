import { authService } from '../../services/auth'

export default defineEventHandler(async (event) => {
  const { sessionId } = await requireAuth(event)

  await authService.logout(sessionId)
  clearRefreshCookie(event)

  return apiSuccess(event, 'SUCCESS', 'Login successful', null)
})
