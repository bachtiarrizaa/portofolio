import { resolve } from 'node:path'
import fsDriver from 'unstorage/drivers/fs'

const DEFAULT_UPLOAD_DIR = '.data/uploads'

export default defineNitroPlugin(() => {
  const base = resolve(useRuntimeConfig().uploadDir || DEFAULT_UPLOAD_DIR)

  useStorage().mount('uploads', fsDriver({ base }))
})
