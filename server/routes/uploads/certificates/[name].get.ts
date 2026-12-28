import { uploadService } from '../../../services/upload'

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name')
  const file = await uploadService.getCertificate(`/uploads/certificates/${name}`)

  if (!file) throw createError({ statusCode: 404, message: 'File not found' })

  setResponseHeaders(event, {
    'content-type': file.mimeType,
    'content-disposition': 'inline',
    'cache-control': 'public, max-age=3600',
    'x-content-type-options': 'nosniff',
  })

  return file.content
})
