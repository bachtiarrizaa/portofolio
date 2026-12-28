import { resolve } from 'node:path'

const DEFAULT_UPLOAD_DIR = '.data/uploads'

export function getUploadDir() {
  return resolve(useRuntimeConfig().uploadDir || DEFAULT_UPLOAD_DIR)
}
