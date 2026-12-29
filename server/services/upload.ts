import { randomUUID } from 'node:crypto'
import { utimes } from 'node:fs/promises'
import { join } from 'node:path'
import {
  certificatePathSchema,
  projectImagePathSchema,
  uploadMimeTypes,
} from '#shared/schemas/upload'
import type { UploadExtension, UploadResponse } from '#shared/types/upload'
import { detectFileExtension } from '../utils/file-type'
import { getUploadDir } from '../utils/upload-dir'

const uploadFolders = {
  certificates: {
    pathSchema: certificatePathSchema,
    message: 'File must be a PDF, JPG, PNG, or WebP',
  },
  projects: {
    pathSchema: projectImagePathSchema,
    message: 'File must be a JPG, PNG, or WebP',
  },
}

const UNUSED_FILE_MAX_AGE_MS = 24 * 60 * 60 * 1000

type UploadFolder = keyof typeof uploadFolders

type StoredFile = {
  content: Buffer
  mimeType: string
}

export class UploadService {
  async saveFile(folder: UploadFolder, content: Buffer): Promise<UploadResponse> {
    const { pathSchema, message } = uploadFolders[folder]
    const path = `/uploads/${folder}/${randomUUID()}.${detectFileExtension(content)}`

    if (!pathSchema.safeParse(path).success) {
      throw apiError('VALIDATION_FAILED', 'Validation failed', { file: [message] })
    }

    await this.storage().setItemRaw(this.toKey(path), content)

    return { path }
  }

  async getFile(path: string): Promise<StoredFile | null> {
    if (!this.isUploadPath(path)) return null

    const content = await this.storage().getItemRaw<Buffer>(this.toKey(path))

    if (!Buffer.isBuffer(content)) {
      if (content) console.error(`Failed to read ${path}`, content)

      return null
    }

    const extension = path.split('.').pop() as UploadExtension

    return { content, mimeType: uploadMimeTypes[extension] }
  }

  async fileExists(path: string): Promise<boolean> {
    return this.storage().hasItem(this.toKey(path))
  }

  async reserveFile(path: string): Promise<boolean> {
    if (!(await this.fileExists(path))) return false

    await this.touchFile(path)

    return this.fileExists(path)
  }

  async findFilesOlderThan(folder: UploadFolder, date: Date): Promise<string[]> {
    const keys = await this.storage().getKeys(folder)
    const paths: string[] = []

    for (const key of keys) {
      const path = `/uploads/${key.replace(':', '/')}`
      if (!this.isUploadPath(path)) continue

      const { mtime } = await this.storage().getMeta(key)
      if (mtime && mtime < date) paths.push(path)
    }

    return paths
  }

  async touchFile(path: string): Promise<void> {
    if (!this.isUploadPath(path)) return

    const now = new Date()

    try {
      await utimes(join(getUploadDir(), path.replace('/uploads/', '')), now, now)
    } catch (error) {
      console.error(`Failed to touch ${path}`, error)
    }
  }

  async deleteFileOlderThan(path: string, date: Date): Promise<void> {
    if (!this.isUploadPath(path)) return

    try {
      const { mtime } = await this.storage().getMeta(this.toKey(path))
      if (!mtime || mtime >= date) return

      await this.storage().removeItem(this.toKey(path))

      if (await this.fileExists(path)) throw new Error('File still exists')
    } catch (error) {
      console.error(`Failed to delete ${path}`, error)
    }
  }

  async deleteUnusedFiles(
    folder: UploadFolder,
    isUsed: (path: string) => Promise<boolean>,
  ): Promise<void> {
    try {
      const date = new Date(Date.now() - UNUSED_FILE_MAX_AGE_MS)
      const paths = await this.findFilesOlderThan(folder, date)

      for (const path of paths) {
        if (!(await isUsed(path))) await this.deleteFileOlderThan(path, date)
      }
    } catch (error) {
      console.error(`Failed to delete unused ${folder} files`, error)
    }
  }

  private isUploadPath(path: string) {
    return Object.values(uploadFolders).some(({ pathSchema }) => pathSchema.safeParse(path).success)
  }

  private storage() {
    return useStorage('uploads')
  }

  private toKey(path: string) {
    return path.replace('/uploads/', '').replace('/', ':')
  }
}

export const uploadService = new UploadService()
