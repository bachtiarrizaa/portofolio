import { loginSchema } from '#shared/schemas/auth'
import { authService } from '../../services/auth'

export default defineEventHandler(async (event) => {
  const loginDto = await validateBody(event, loginSchema)
  const result = await authService.login(loginDto, getClientIp(event), getDeviceCookie(event))

  if (!result) throw apiError('INVALID_CREDENTIALS', 'Invalid email or password')

  setRefreshCookie(event, result.refreshToken)
  setDeviceCookie(event, result.deviceToken)

  return apiSuccess(event, 'SUCCESS', 'Login successful', result.authResponse)
})
