import type { H3Event } from 'h3'
import { z } from 'zod'

export function getIdParam(event: H3Event) {
  const result = z.uuid().safeParse(getRouterParam(event, 'id'))

  if (!result.success) throw apiError('MALFORMED_REQUEST', 'Invalid id')

  return result.data
}
