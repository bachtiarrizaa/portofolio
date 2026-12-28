import type { H3Event } from 'h3'

const DEVICE_COOKIE = 'device_token'

export function getDeviceCookie(event: H3Event) {
  return getCookie(event, DEVICE_COOKIE)
}

export function setDeviceCookie(event: H3Event, deviceToken: string) {
  setCookie(event, DEVICE_COOKIE, deviceToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/api/auth/login',
    maxAge: jwtService.deviceMaxAge,
  })
}
