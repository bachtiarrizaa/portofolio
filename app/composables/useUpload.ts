import type { ApiSuccess } from '#shared/types/api'
import type { UploadResponse } from '#shared/types/upload'
import { uploadMimeTypes } from '#shared/schemas/upload'
import { parseMaxUploadSizeMb } from '#shared/utils/max-upload-size'

const allowedMimeTypes: string[] = Object.values(uploadMimeTypes)

export function useUpload() {
  const api = useApi()
  const maxSizeMb = parseMaxUploadSizeMb(useRuntimeConfig().public.maxUploadSizeMb)

  function getFileError(file: File | null) {
    if (!file) return null
    if (file.type && !allowedMimeTypes.includes(file.type)) {
      return 'File must be a PDF, JPG, PNG, or WebP'
    }

    return file.size > maxSizeMb * 1024 * 1024 ? `File must be ${maxSizeMb} MB or smaller` : null
  }

  async function uploadFile(file: File, url = '/api/admin/uploads') {
    const body = new FormData()
    body.append('file', file)

    const response = await api<ApiSuccess<UploadResponse>>(url, {
      method: 'POST',
      body,
    })

    return response.data.path
  }

  return { allowedMimeTypes, maxSizeMb, getFileError, uploadFile }
}
