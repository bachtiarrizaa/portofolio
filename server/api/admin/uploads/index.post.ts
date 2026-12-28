import { uploadService } from '../../../services/upload'

export default defineEventHandler(async (event) => {
  const content = await readUploadedFile(event)
  const upload = await uploadService.saveCertificate(content)

  return apiSuccess(event, 'DATA_CREATED', 'File uploaded', upload)
})
