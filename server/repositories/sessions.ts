import { and, eq, gt, isNotNull, isNull } from 'drizzle-orm'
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
      .select({
        userId: sessions.userId,
        revokedAt: sessions.revokedAt,
        rotatedAt: sessions.rotatedAt,
      })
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
        .set({ revokedAt: now, rotatedAt: now })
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
    await db.transaction(async (tx) => {
      const [session] = await tx
        .update(sessions)
        .set({ revokedAt: new Date() })
        .where(and(eq(sessions.id, id), isNull(sessions.revokedAt)))
        .returning({ userId: sessions.userId })

      if (!session) return

      await tx
        .update(sessions)
        .set({ rotatedAt: null })
        .where(and(eq(sessions.userId, session.userId), isNotNull(sessions.rotatedAt)))
    })
  }

  async revokeAllByUserId(userId: string) {
    await db.transaction(async (tx) => {
      await tx
        .update(sessions)
        .set({ revokedAt: new Date() })
        .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)))

      await tx
        .update(sessions)
        .set({ rotatedAt: null })
        .where(and(eq(sessions.userId, userId), isNotNull(sessions.rotatedAt)))
    })
  }
}

export const sessionRepository = new SessionRepository()
