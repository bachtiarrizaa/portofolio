import { certificationService } from '../../../services/certification'
import { uploadService } from '../../../services/upload'

export default defineEventHandler(async (event) => {
  const content = await readUploadedFile(event)
  const upload = await uploadService.saveFile('certificates', content)

  event.waitUntil(certificationService.deleteUnusedFiles())

  return apiSuccess(event, 'DATA_CREATED', 'File uploaded', upload)
})
