import argon2 from 'argon2'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { users } from '../schema/users'

export async function usersSeed(db: NodePgDatabase) {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD

  if (!email || !password) {
    console.log('users: skipped, SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD is empty')
    return
  }

  if (password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters')
  }

  const passwordHash = await argon2.hash(password)

  const created = await db
    .insert(users)
    .values({ email, passwordHash })
    .onConflictDoNothing({ target: users.email })
    .returning({ id: users.id })

  console.log(created.length > 0 ? 'users: admin created' : 'users: admin already exists')
}
