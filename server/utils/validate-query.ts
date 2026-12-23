import type { H3Event } from 'h3'
import { z } from 'zod'

export function validateQuery<T extends z.ZodType>(event: H3Event, schema: T) {
  const result = schema.safeParse(getQuery(event))

  if (!result.success) {
    throw apiError(
      'VALIDATION_FAILED',
      'Validation failed',
      z.flattenError(result.error).fieldErrors,
    )
  }

  return result.data
}
