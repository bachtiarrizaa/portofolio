import { randomUUID } from 'node:crypto'
import jwt from 'jsonwebtoken'

const DEVICE_AUDIENCE = 'device'

export class JwtService {
  readonly deviceMaxAge = 90 * 24 * 60 * 60

  constructor(
    private readonly accessSecret: string,
    private readonly refreshSecret: string,
    readonly accessMaxAge: number,
    readonly refreshMaxAge: number,
  ) {}

  signAccessToken(userId: string, sessionId: string) {
    return jwt.sign({}, this.accessSecret, {
      algorithm: 'HS256',
      subject: userId,
      jwtid: sessionId,
      expiresIn: this.accessMaxAge,
    })
  }

  signRefreshToken(userId: string, sessionId: string) {
    return jwt.sign({}, this.refreshSecret, {
      algorithm: 'HS256',
      subject: userId,
      jwtid: sessionId,
      expiresIn: this.refreshMaxAge,
    })
  }

  signDeviceToken(email: string) {
    return jwt.sign({}, this.refreshSecret, {
      algorithm: 'HS256',
      audience: DEVICE_AUDIENCE,
      subject: email,
      jwtid: randomUUID(),
      expiresIn: this.deviceMaxAge,
    })
  }

  verifyAccessToken(token: string) {
    return this.verifySession(token, this.accessSecret)
  }

  verifyRefreshToken(token: string) {
    return this.verifySession(token, this.refreshSecret)
  }

  verifyDeviceToken(token: string) {
    const payload = this.verify(token, this.refreshSecret, DEVICE_AUDIENCE)

    return payload && { email: payload.subject, deviceId: payload.id }
  }

  private verifySession(token: string, secret: string) {
    const payload = this.verify(token, secret)

    return payload && { userId: payload.subject, sessionId: payload.id }
  }

  private verify(token: string, secret: string, audience?: string) {
    try {
      const payload = jwt.verify(token, secret, { algorithms: ['HS256'], audience })

      if (typeof payload === 'string' || !payload.sub || !payload.jti) return null

      return { subject: payload.sub, id: payload.jti }
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) return null

      throw error
    }
  }
}

const config = useRuntimeConfig()

export const jwtService = new JwtService(
  config.jwtAccessSecret,
  config.jwtRefreshSecret,
  config.jwtAccessMaxAgeMinutes * 60,
  config.jwtRefreshMaxAgeDays * 24 * 60 * 60,
)
