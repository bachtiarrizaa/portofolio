import type { z } from 'zod'
import type { listQuerySchema } from '../schemas/pagination'
import type { errorCodes, successCodes } from '../utils/api-codes'

export type SuccessCode = keyof typeof successCodes
export type ErrorCode = keyof typeof errorCodes

export type ListQuery = z.infer<typeof listQuerySchema>

export type PaginationMeta = {
  page: number
  perPage: number
  total: number
  totalPages: number
}

export type FieldErrors = Record<string, string[] | undefined>

export type ApiSuccess<T> = {
  success: true
  code: SuccessCode
  statusCode: number
  message: string
  data: T
  meta?: PaginationMeta
}

export type ApiError = {
  success: false
  code: ErrorCode
  statusCode: number
  message: string
  errors?: FieldErrors
}
