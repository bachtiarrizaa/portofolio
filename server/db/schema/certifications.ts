import { check, date, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps } from '../timestamps'
import { sql } from 'drizzle-orm'

export const certifications = pgTable(
  'certifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 200 }).notNull(),
    issuer: varchar('issuer', { length: 200 }).notNull(),
    issuedOn: date('issued_on').notNull(),
    expiresOn: date('expires_on'),
    credentialUrl: text('credential_url'),
    credentialFile: text('credential_file'),
    credentialFileName: varchar('credential_file_name', { length: 255 }),
    ...timestamps,
  },
  (table) => [check('certifications_date_check', sql`${table.expiresOn} >= ${table.issuedOn}`)],
)
