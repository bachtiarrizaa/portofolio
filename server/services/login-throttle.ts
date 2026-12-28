import {
  loginThrottleRepository,
  type LoginThrottleRepository,
} from '../repositories/login-throttles'

const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS_PER_IP = 5
const MAX_ATTEMPTS_PER_EMAIL = 20
const MAX_ATTEMPTS_PER_DEVICE = 20

export class LoginThrottleService {
  constructor(private readonly loginThrottleRepository: LoginThrottleRepository) {}

  async consume(ip: string, email: string, deviceId: string | null): Promise<void> {
    await this.loginThrottleRepository.deleteExpired()
    await this.hit(this.ipKey(ip), MAX_ATTEMPTS_PER_IP)

    if (deviceId) await this.hit(this.deviceKey(deviceId), MAX_ATTEMPTS_PER_DEVICE)
    else await this.hit(this.emailKey(email), MAX_ATTEMPTS_PER_EMAIL)
  }

  async reset(ip: string, email: string, deviceId: string | null): Promise<void> {
    await this.loginThrottleRepository.deleteByKeys([
      this.ipKey(ip),
      deviceId ? this.deviceKey(deviceId) : this.emailKey(email),
    ])
  }

  private async hit(key: string, maxAttempts: number) {
    const { attempts, resetAt } = await this.loginThrottleRepository.increment(key, WINDOW_MS)

    if (attempts <= maxAttempts) return

    const minutes = Math.max(1, Math.ceil((resetAt.getTime() - Date.now()) / 60_000))

    throw apiError(
      'RATE_LIMITED',
      `Too many login attempts. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
    )
  }

  private ipKey(ip: string) {
    return `ip:${ip}`
  }

  private emailKey(email: string) {
    return `email:${email}`
  }

  private deviceKey(deviceId: string) {
    return `device:${deviceId}`
  }
}

export const loginThrottleService = new LoginThrottleService(loginThrottleRepository)
