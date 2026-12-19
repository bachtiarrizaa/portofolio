import type { H3Event } from 'h3'
import { z } from 'zod'

export async function validateBody<T extends z.ZodType>(event: H3Event, schema: T) {
  const result = schema.safeParse((await readBody(event)) ?? {})

  if (!result.success) {
    throw apiError(
      'VALIDATION_FAILED',
      'Validation failed',
      z.flattenError(result.error).fieldErrors,
    )
  }

  return result.data
}
