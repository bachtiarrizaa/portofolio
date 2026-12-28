import type { ApiSuccess } from '#shared/types/api'
import type { AuthResponse, LoginDto, RefreshResponse } from '#shared/types/auth'
import type { ProfileMeResponse } from '#shared/types/profile'

type AuthUser = AuthResponse['user']

export type AuthRequestOptions = NonNullable<Parameters<typeof $fetch>[1]>

let refreshing: Promise<void> | null = null
let restoring: Promise<boolean> | null = null

export function useAuth() {
  const accessToken = useState<string | null>('auth:access-token', () => null)
  const user = useState<AuthUser | null>('auth:user', () => null)

  function clearSession() {
    accessToken.value = null
    user.value = null
  }

  function withToken(options: AuthRequestOptions = {}): AuthRequestOptions {
    const headers = new Headers(options.headers as HeadersInit | undefined)

    if (accessToken.value) headers.set('Authorization', `Bearer ${accessToken.value}`)

    return { ...options, headers }
  }

  function refresh() {
    refreshing ??= $fetch<ApiSuccess<RefreshResponse>>('/api/auth/refresh', { method: 'POST' })
      .then((response) => {
        accessToken.value = response.data.accessToken
      })
      .catch((error) => {
        if (toApiError(error)?.statusCode === 401) clearSession()
        throw error
      })
      .finally(() => {
        refreshing = null
      })

    return refreshing
  }

  async function request<T>(url: string, options?: AuthRequestOptions): Promise<T> {
    try {
      return await $fetch<T>(url, withToken(options))
    } catch (error) {
      if (toApiError(error)?.statusCode !== 401) throw error

      await refresh()

      return await $fetch<T>(url, withToken(options))
    }
  }

  async function fetchMe() {
    const response = await request<ApiSuccess<ProfileMeResponse>>('/api/profile/me')
    user.value = response.data
  }

  function restoreSession() {
    if (user.value) return Promise.resolve(true)

    restoring ??= (async () => {
      try {
        if (!accessToken.value) await refresh()
        await fetchMe()
        return true
      } catch {
        clearSession()
        return false
      }
    })().finally(() => {
      restoring = null
    })

    return restoring
  }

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
      const response = await request<ApiSuccess<null>>('/api/auth/logout', { method: 'POST' })
      return response.message
    } finally {
      clearSession()
    }
  }

  return {
    accessToken: readonly(accessToken),
    user: readonly(user),
    isLoggedIn: computed(() => user.value !== null),
    login,
    logout,
    refresh,
    request,
    restoreSession,
  }
}
