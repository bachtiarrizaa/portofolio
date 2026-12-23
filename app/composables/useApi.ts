import { type AuthRequestOptions, useAuth } from '~/features/auth'

export function useApi() {
  const { request, isLoggedIn } = useAuth()

  return async function api<T>(url: string, options?: AuthRequestOptions): Promise<T> {
    try {
      return await request<T>(url, options)
    } catch (error) {
      if (!isLoggedIn.value) {
        notify.error(toApiError(error)?.message ?? 'Your session has expired. Please sign in again.')
        await navigateTo('/admin/login')
      }

      throw error
    }
  }
}
