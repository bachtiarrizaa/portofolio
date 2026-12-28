import { randomUUID } from 'node:crypto'
import { certificatePathSchema, uploadMimeTypes } from '#shared/schemas/upload'
import type { UploadExtension, UploadResponse } from '#shared/types/upload'
import { detectFileExtension } from '../utils/file-type'

type StoredFile = {
  content: Buffer
  mimeType: string
}

export class UploadService {
  async saveCertificate(content: Buffer): Promise<UploadResponse> {
    const extension = detectFileExtension(content)

    if (!extension) {
      throw apiError('VALIDATION_FAILED', 'Validation failed', {
        file: ['File must be a PDF, JPG, PNG, or WebP'],
      })
    }

    const path = `/uploads/certificates/${randomUUID()}.${extension}`
    await this.storage().setItemRaw(this.toKey(path), content)

    return { path }
  }

  async getCertificate(path: string): Promise<StoredFile | null> {
    if (!certificatePathSchema.safeParse(path).success) return null

    const content = await this.storage().getItemRaw<Buffer>(this.toKey(path))

    if (!Buffer.isBuffer(content)) {
      if (content) console.error(`Failed to read ${path}`, content)

      return null
    }

    const extension = path.split('.').pop() as UploadExtension

    return { content, mimeType: uploadMimeTypes[extension] }
  }

  async certificateExists(path: string): Promise<boolean> {
    return this.storage().hasItem(this.toKey(path))
  }

  async deleteCertificate(path: string): Promise<void> {
    if (!certificatePathSchema.safeParse(path).success) return

    try {
      await this.storage().removeItem(this.toKey(path))

      if (await this.certificateExists(path)) throw new Error('File still exists')
    } catch (error) {
      console.error(`Failed to delete ${path}`, error)
    }
  }

  private storage() {
    return useStorage('uploads')
  }

  private toKey(path: string) {
    return path.replace('/uploads/', '').replace('/', ':')
  }
}

export const uploadService = new UploadService()
