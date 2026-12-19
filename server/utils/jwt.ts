import jwt from 'jsonwebtoken'

export class JwtService {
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

  verifyAccessToken(token: string) {
    return this.verify(token, this.accessSecret)
  }

  verifyRefreshToken(token: string) {
    return this.verify(token, this.refreshSecret)
  }

  private verify(token: string, secret: string) {
    try {
      const payload = jwt.verify(token, secret, { algorithms: ['HS256'] })

      if (typeof payload === 'string' || !payload.sub || !payload.jti) return null

      return { userId: payload.sub, sessionId: payload.jti }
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
