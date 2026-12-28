import type { H3Event } from 'h3'
import { parseMaxUploadSizeMb } from '#shared/utils/max-upload-size'

const MULTIPART_OVERHEAD = 16 * 1024

export async function readUploadedFile(event: H3Event) {
  const maxSizeMb = parseMaxUploadSizeMb(useRuntimeConfig(event).public.maxUploadSizeMb)
  const maxSize = maxSizeMb * 1024 * 1024
  const contentLength = Number(getHeader(event, 'content-length'))

  if (!contentLength) throw apiError('MALFORMED_REQUEST', 'Content-Length header is required')

  if (contentLength > maxSize + MULTIPART_OVERHEAD) throw fileTooLarge(maxSizeMb)

  const parts = await readMultipartFormData(event)
  const file = parts?.find((part) => part.name === 'file')

  if (!file?.data.length) {
    throw apiError('VALIDATION_FAILED', 'Validation failed', { file: ['File is required'] })
  }

  if (file.data.length > maxSize) throw fileTooLarge(maxSizeMb)

  return file.data
}

function fileTooLarge(maxSizeMb: number) {
  return apiError('PAYLOAD_TOO_LARGE', `File must be ${maxSizeMb} MB or smaller`)
}
