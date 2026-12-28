import { inArray, lte, sql } from 'drizzle-orm'
import { loginThrottles } from '../db/schema/login-throttles'

export class LoginThrottleRepository {
  async increment(key: string, windowMs: number) {
    const now = new Date()
    const resetAt = new Date(now.getTime() + windowMs)
    const isExpired = lte(loginThrottles.resetAt, now)

    const [throttle] = await db
      .insert(loginThrottles)
      .values({ key, attempts: 1, resetAt })
      .onConflictDoUpdate({
        target: loginThrottles.key,
        set: {
          attempts: sql`case when ${isExpired} then 1 else ${loginThrottles.attempts} + 1 end`,
          resetAt: sql`case when ${isExpired} then excluded.reset_at else ${loginThrottles.resetAt} end`,
        },
      })
      .returning({ attempts: loginThrottles.attempts, resetAt: loginThrottles.resetAt })

    return throttle!
  }

  async deleteByKeys(keys: string[]) {
    await db.delete(loginThrottles).where(inArray(loginThrottles.key, keys))
  }

  async deleteExpired() {
    const expired = db
      .select({ key: loginThrottles.key })
      .from(loginThrottles)
      .where(lte(loginThrottles.resetAt, new Date()))
      .for('update', { skipLocked: true })

    await db.delete(loginThrottles).where(inArray(loginThrottles.key, expired))
  }
}

export const loginThrottleRepository = new LoginThrottleRepository()
