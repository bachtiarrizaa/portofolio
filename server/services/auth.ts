import { randomUUID } from 'node:crypto'
import argon2 from 'argon2'
import type { AuthResponse, LoginDto, RefreshResponse } from '#shared/types/auth'
import { sessionRepository, type SessionRepository } from '../repositories/sessions'
import { userRepository, type UserRepository } from '../repositories/users'
import { jwtService, type JwtService } from '../utils/jwt'
import { loginThrottleService, type LoginThrottleService } from './login-throttle'

const ROTATION_GRACE_MS = 10_000
const dummyPasswordHash = argon2.hash(randomUUID())

type LoginResult = {
  authResponse: AuthResponse
  refreshToken: string
  deviceToken: string
}

type RefreshResult = {
  authResponse: RefreshResponse
  refreshToken: string
}

type AuthSession = {
  userId: string
  sessionId: string
}

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly jwtService: JwtService,
    private readonly loginThrottleService: LoginThrottleService,
  ) {}

  async login(loginDto: LoginDto, ip: string, deviceToken?: string): Promise<LoginResult | null> {
    const deviceId = this.findDeviceId(loginDto.email, deviceToken)

    await this.loginThrottleService.consume(ip, loginDto.email, deviceId)

    const user = await this.userRepository.findByEmail(loginDto.email)

    const passwordHash = user?.passwordHash ?? (await dummyPasswordHash)
    const isPasswordValid = await argon2.verify(passwordHash, loginDto.password)

    if (!user || !isPasswordValid) return null

    await this.loginThrottleService.reset(ip, loginDto.email, deviceId)

    const session = await this.sessionRepository.create(user.id, this.sessionExpiry())
    const { accessToken, refreshToken } = this.signTokens(session)

    return {
      authResponse: {
        user: { id: user.id, email: user.email },
        accessToken,
      },
      refreshToken,
      deviceToken: this.jwtService.signDeviceToken(user.email),
    }
  }

  async refresh(oldRefreshToken: string): Promise<RefreshResult | null> {
    const payload = this.jwtService.verifyRefreshToken(oldRefreshToken)

    if (!payload) return null

    const newSession = await this.sessionRepository.rotate(payload.sessionId, this.sessionExpiry())

    if (newSession) return this.toRefreshResult(newSession)

    const oldSession = await this.sessionRepository.findById(payload.sessionId)

    if (oldSession?.rotatedAt && Date.now() - oldSession.rotatedAt.getTime() < ROTATION_GRACE_MS) {
      const session = await this.sessionRepository.create(oldSession.userId, this.sessionExpiry())

      return this.toRefreshResult(session)
    }

    if (oldSession?.revokedAt) await this.sessionRepository.revokeAllByUserId(oldSession.userId)

    return null
  }

  async authenticate(accessToken: string): Promise<AuthSession | null> {
    const payload = this.jwtService.verifyAccessToken(accessToken)

    if (!payload) return null

    const session = await this.sessionRepository.findActiveById(payload.sessionId)

    return session ? { userId: session.userId, sessionId: session.id } : null
  }

  async logout(sessionId: string): Promise<void> {
    await this.sessionRepository.revoke(sessionId)
  }

  private findDeviceId(email: string, deviceToken?: string) {
    const device = deviceToken ? this.jwtService.verifyDeviceToken(deviceToken) : null

    return device?.email === email ? device.deviceId : null
  }

  private sessionExpiry() {
    return new Date(Date.now() + this.jwtService.refreshMaxAge * 1000)
  }

  private toRefreshResult(session: { id: string; userId: string }): RefreshResult {
    const { accessToken, refreshToken } = this.signTokens(session)

    return { authResponse: { accessToken }, refreshToken }
  }

  private signTokens(session: { id: string; userId: string }) {
    return {
      accessToken: this.jwtService.signAccessToken(session.userId, session.id),
      refreshToken: this.jwtService.signRefreshToken(session.userId, session.id),
    }
  }
}

export const authService = new AuthService(
  userRepository,
  sessionRepository,
  jwtService,
  loginThrottleService,
)
