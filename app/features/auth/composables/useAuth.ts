import type { ApiSuccess } from '#shared/types/api'
import type { AuthResponse, LoginDto } from '#shared/types/auth'

type AuthUser = AuthResponse['user']

export function useAuth() {
  const accessToken = useState<string | null>('auth:access-token', () => null)
  const user = useState<AuthUser | null>('auth:user', () => null)

  async function login(loginDto: LoginDto) {
    const response = await $fetch<ApiSuccess<AuthResponse>>('/api/auth/login', {
      method: 'POST',
      body: loginDto,
    })

    accessToken.value = response.data.accessToken
    user.value = response.data.user

    return response.message
  }

  async function logout() {
    try {
      const response = await $fetch<ApiSuccess<null>>('/api/auth/logout', {
        method: 'POST',
        headers: accessToken.value ? { Authorization: `Bearer ${accessToken.value}` } : {},
      })

      return response.message
    } finally {
      accessToken.value = null
      user.value = null
    }
  }

  return {
    accessToken: readonly(accessToken),
    user: readonly(user),
    isLoggedIn: computed(() => user.value !== null),
    login,
    logout,
  }
}
