import argon2 from 'argon2'
import type { AuthResponse, LoginDto, RefreshResponse } from '#shared/types/auth'
import { sessionRepository, type SessionRepository } from '../repositories/sessions'
import { userRepository, type UserRepository } from '../repositories/users'
import { jwtService, type JwtService } from '../utils/jwt'

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.userRepository.findByEmail(loginDto.email)

    if (!user || !(await argon2.verify(user.passwordHash, loginDto.password))) return null

    const session = await this.sessionRepository.create(user.id, this.sessionExpiry())
    const { accessToken, refreshToken } = this.signTokens(session)
    const authResponse: AuthResponse = {
      user: { id: user.id, email: user.email },
      accessToken,
    }

    return { authResponse, refreshToken }
  }

  async refresh(oldRefreshToken: string) {
    const payload = this.jwtService.verifyRefreshToken(oldRefreshToken)

    if (!payload) return null

    const newSession = await this.sessionRepository.rotate(payload.sessionId, this.sessionExpiry())

    if (newSession) {
      const { accessToken, refreshToken } = this.signTokens(newSession)
      const authResponse: RefreshResponse = { accessToken }

      return { authResponse, refreshToken }
    }

    const oldSession = await this.sessionRepository.findById(payload.sessionId)

    if (oldSession?.revokedAt) await this.sessionRepository.revokeAllByUserId(oldSession.userId)

    return null
  }

  async authenticate(accessToken: string) {
    const payload = this.jwtService.verifyAccessToken(accessToken)

    if (!payload) return null

    const session = await this.sessionRepository.findActiveById(payload.sessionId)

    return session ? { userId: session.userId, sessionId: session.id } : null
  }

  async logout(sessionId: string) {
    await this.sessionRepository.revoke(sessionId)
  }

  private sessionExpiry() {
    return new Date(Date.now() + this.jwtService.refreshMaxAge * 1000)
  }

  private signTokens(session: { id: string; userId: string }) {
    return {
      accessToken: this.jwtService.signAccessToken(session.userId, session.id),
      refreshToken: this.jwtService.signRefreshToken(session.userId, session.id),
    }
  }
}

export const authService = new AuthService(userRepository, sessionRepository, jwtService)
