import { count, desc, eq, ilike, or } from 'drizzle-orm'
import { certifications } from '../db/schema/certifications'
import type { ListQuery } from '#shared/types/api'
import type { CreateCertificationDto, UpdateCertificationDto } from '#shared/types/certification'

const certificationColumns = {
  id: certifications.id,
  name: certifications.name,
  issuer: certifications.issuer,
  issuedOn: certifications.issuedOn,
  expiresOn: certifications.expiresOn,
  credentialUrl: certifications.credentialUrl,
  credentialFile: certifications.credentialFile,
  credentialFileName: certifications.credentialFileName,
  createdAt: certifications.createdAt,
  updatedAt: certifications.updatedAt,
}

export class CertificationRepository {
  async findAll({ page, perPage, search }: ListQuery) {
    const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`
    const where = search
      ? or(ilike(certifications.name, pattern), ilike(certifications.issuer, pattern))
      : undefined

    const [items, [result]] = await Promise.all([
      db
        .select(certificationColumns)
        .from(certifications)
        .where(where)
        .orderBy(desc(certifications.issuedOn), desc(certifications.createdAt))
        .limit(perPage)
        .offset((page - 1) * perPage),
      db.select({ total: count() }).from(certifications).where(where),
    ])

    return { items, total: result?.total ?? 0 }
  }

  async findById(id: string) {
    const [certification] = await db
      .select(certificationColumns)
      .from(certifications)
      .where(eq(certifications.id, id))

    return certification ?? null
  }

  async isCredentialFileUsed(credentialFile: string) {
    const [certification] = await db
      .select({ id: certifications.id })
      .from(certifications)
      .where(eq(certifications.credentialFile, credentialFile))
      .limit(1)

    return !!certification
  }

  async create(createCertificationDto: CreateCertificationDto) {
    const [certification] = await db
      .insert(certifications)
      .values(createCertificationDto)
      .returning(certificationColumns)

    return certification!
  }

  async update(id: string, updateCertificationDto: UpdateCertificationDto) {
    const [certification] = await db
      .update(certifications)
      .set(updateCertificationDto)
      .where(eq(certifications.id, id))
      .returning(certificationColumns)

    return certification ?? null
  }

  async delete(id: string) {
    const [certification] = await db
      .delete(certifications)
      .where(eq(certifications.id, id))
      .returning({ id: certifications.id, credentialFile: certifications.credentialFile })

    return certification ?? null
  }
}

export const certificationRepository = new CertificationRepository()
