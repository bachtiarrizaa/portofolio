import fsDriver from 'unstorage/drivers/fs'
import { getUploadDir } from '../utils/upload-dir'

export default defineNitroPlugin(() => {
  useStorage().mount('uploads', fsDriver({ base: getUploadDir() }))
})
