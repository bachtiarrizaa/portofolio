import { loginSchema } from '#shared/schemas/auth'
import { authService } from '../../services/auth'

export default defineEventHandler(async (event) => {
  const loginDto = await validateBody(event, loginSchema)
  const result = await authService.login(loginDto, getClientIp(event))

  if (!result) throw apiError('INVALID_CREDENTIALS', 'Invalid email or password')

  setRefreshCookie(event, result.refreshToken)

  return apiSuccess(event, 'SUCCESS', 'Login successful', result.authResponse)
})
