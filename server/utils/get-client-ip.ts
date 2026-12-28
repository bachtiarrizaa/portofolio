import { isIP } from 'node:net'
import type { H3Event } from 'h3'

export function getClientIp(event: H3Event) {
  if (useRuntimeConfig(event).trustProxy) {
    const forwardedIp = getHeader(event, 'x-forwarded-for')?.split(',').pop()?.trim()

    if (forwardedIp && isIP(forwardedIp)) return forwardedIp
  }

  return getRequestIP(event) ?? 'unknown'
}
