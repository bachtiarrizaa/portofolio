import type { ApiError } from '#shared/types/api'

export function toApiError(error: unknown): ApiError | null {
  if (typeof error !== 'object' || error === null || !('data' in error)) return null

  const data = error.data as Partial<ApiError> | undefined

  return data?.success === false && data.code ? (data as ApiError) : null
}
