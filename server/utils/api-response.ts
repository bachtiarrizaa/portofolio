import type { H3Event } from 'h3'
import type {
  ApiSuccess,
  ErrorCode,
  FieldErrors,
  PaginationMeta,
  SuccessCode,
} from '#shared/types/api'
import { errorCodes, successCodes } from '#shared/utils/api-codes'

export function apiSuccess<T>(
  event: H3Event,
  code: SuccessCode,
  message: string,
  data: T,
  meta?: PaginationMeta,
): ApiSuccess<T> {
  const statusCode = successCodes[code]

  setResponseStatus(event, statusCode)

  return { success: true, code, statusCode, message, data, ...(meta && { meta }) }
}

export function apiError(code: ErrorCode, message: string, errors?: FieldErrors) {
  return createError({ statusCode: errorCodes[code], message, data: { code, errors } })
}
