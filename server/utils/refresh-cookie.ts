import type { H3Event } from 'h3'

const REFRESH_COOKIE = 'refresh_token'

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: !import.meta.dev,
  path: '/',
} as const

export function getRefreshCookie(event: H3Event) {
  return getCookie(event, REFRESH_COOKIE)
}

export function setRefreshCookie(event: H3Event, refreshToken: string) {
  setCookie(event, REFRESH_COOKIE, refreshToken, {
    ...cookieOptions,
    maxAge: jwtService.refreshMaxAge,
  })
}

export function clearRefreshCookie(event: H3Event) {
  deleteCookie(event, REFRESH_COOKIE, cookieOptions)
}
