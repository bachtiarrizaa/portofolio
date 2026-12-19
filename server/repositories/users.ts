import { eq } from 'drizzle-orm'
import { users } from '../db/schema/users'

export class UserRepository {
  async findByEmail(email: string) {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    return user ?? null
  }

  async findByUserId(id: string) {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1)

    return user ?? null
  }
}

export const userRepository = new UserRepository()
