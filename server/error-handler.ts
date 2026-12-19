import type { ApiError, ErrorCode, FieldErrors } from '#shared/types/api'
import { errorCodes } from '#shared/utils/api-codes'

const defaultErrors: Record<number, { code: ErrorCode; message: string }> = {
  400: { code: 'MALFORMED_REQUEST', message: 'Malformed request' },
  401: { code: 'UNAUTHENTICATED', message: 'Authentication required' },
  404: { code: 'NOT_FOUND', message: 'Resource not found' },
  405: { code: 'NOT_FOUND', message: 'Resource not found' },
  409: { code: 'CONFLICT', message: 'Data conflict' },
  413: { code: 'PAYLOAD_TOO_LARGE', message: 'Payload too large' },
  429: { code: 'RATE_LIMITED', message: 'Too many requests' },
}

const duplicateError = { code: 'CONFLICT', message: 'Data already exists' } as const
const internalError = { code: 'INTERNAL_ERROR', message: 'Internal server error' } as const

const UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof Error)) return false

  return ('code' in error && error.code === UNIQUE_VIOLATION) || isUniqueViolation(error.cause)
}

export default defineNitroErrorHandler((error, event) => {
  if (!event.path.startsWith('/api/')) return

  const custom = error.data as { code?: ErrorCode; errors?: FieldErrors } | undefined

  const { code, message } =
    custom?.code && custom.code in errorCodes
      ? { code: custom.code, message: error.message }
      : isUniqueViolation(error)
        ? duplicateError
        : (defaultErrors[error.statusCode] ?? internalError)

  const statusCode = errorCodes[code]

  if (statusCode >= 500) console.error(`[${event.method} ${event.path}]`, error)

  const body: ApiError = {
    success: false,
    code,
    statusCode,
    message,
    ...(custom?.errors && code === 'VALIDATION_FAILED' && { errors: custom.errors }),
  }

  setResponseStatus(event, statusCode)
  setResponseHeader(event, 'cache-control', 'no-store')

  return send(event, JSON.stringify(body), 'application/json')
})
