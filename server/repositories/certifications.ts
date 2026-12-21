import { desc, eq } from 'drizzle-orm'
import { certifications } from '../db/schema/certifications'
import type { CreateCertificationDto, UpdateCertificationDto } from '#shared/types/certification'

const certificationColumns = {
  id: certifications.id,
  name: certifications.name,
  issuer: certifications.issuer,
  issuedOn: certifications.issuedOn,
  expiresOn: certifications.expiresOn,
  credentialUrl: certifications.credentialUrl,
  credentialFile: certifications.credentialFile,
  createdAt: certifications.createdAt,
  updatedAt: certifications.updatedAt,
}

export class CertificationRepository {
  async findAll() {
    return db
      .select(certificationColumns)
      .from(certifications)
      .orderBy(desc(certifications.issuedOn), desc(certifications.createdAt))
  }

  async findById(id: string) {
    const [certification] = await db
      .select(certificationColumns)
      .from(certifications)
      .where(eq(certifications.id, id))

    return certification ?? null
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
      .returning({ id: certifications.id })

    return certification ?? null
  }
}

export const certificationRepository = new CertificationRepository()
