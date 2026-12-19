import { and, eq, gt, isNull } from 'drizzle-orm'
import { sessions } from '../db/schema/sessions'

export class SessionRepository {
  async create(userId: string, expiresAt: Date) {
    const [session] = await db
      .insert(sessions)
      .values({ userId, expiresAt })
      .returning({ id: sessions.id, userId: sessions.userId })

    return session!
  }

  async findActiveById(id: string) {
    const [session] = await db
      .select({ id: sessions.id, userId: sessions.userId })
      .from(sessions)
      .where(
        and(eq(sessions.id, id), isNull(sessions.revokedAt), gt(sessions.expiresAt, new Date())),
      )
      .limit(1)

    return session ?? null
  }

  async findById(id: string) {
    const [session] = await db
      .select({ userId: sessions.userId, revokedAt: sessions.revokedAt })
      .from(sessions)
      .where(eq(sessions.id, id))
      .limit(1)

    return session ?? null
  }

  async rotate(id: string, expiresAt: Date) {
    return db.transaction(async (tx) => {
      const now = new Date()

      const [oldSession] = await tx
        .update(sessions)
        .set({ revokedAt: now })
        .where(and(eq(sessions.id, id), isNull(sessions.revokedAt), gt(sessions.expiresAt, now)))
        .returning({ userId: sessions.userId })

      if (!oldSession) return null

      const [newSession] = await tx
        .insert(sessions)
        .values({ userId: oldSession.userId, expiresAt })
        .returning({ id: sessions.id, userId: sessions.userId })

      return newSession!
    })
  }

  async revoke(id: string) {
    await db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.id, id), isNull(sessions.revokedAt)))
  }

  async revokeAllByUserId(userId: string) {
    await db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)))
  }
}

export const sessionRepository = new SessionRepository()
