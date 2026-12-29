import { imageMimeTypes } from '#shared/schemas/upload'
import type { ProjectFormImage } from '../form'
import { useProjectMutations } from './useProjectMutations'

export type PickImages = (files: File[]) => { images: ProjectFormImage[]; errors: string[] }

export function useImagePicker() {
  const { maxSizeMb } = useUpload()
  const { uploadImage } = useProjectMutations()
  const urls: string[] = []
  const uploadedPaths = new Map<File, string>()

  const pickImages: PickImages = (files) => {
    const images: ProjectFormImage[] = []
    const errors: string[] = []

    for (const file of files) {
      if (!imageMimeTypes.includes(file.type)) {
        errors.push(`${file.name} must be a JPG, PNG, or WebP`)
      } else if (file.size > maxSizeMb * 1024 * 1024) {
        errors.push(`${file.name} must be ${maxSizeMb} MB or smaller`)
      } else {
        const url = URL.createObjectURL(file)
        urls.push(url)
        images.push({ file, path: null, url })
      }
    }

    return { images, errors }
  }

  async function getImagePath({ file, path }: ProjectFormImage, field: 'coverImage' | 'images') {
    if (!file) return path!

    try {
      const uploadedPath = uploadedPaths.get(file) ?? (await uploadImage(file))
      uploadedPaths.set(file, uploadedPath)

      return uploadedPath
    } catch (error) {
      const apiError = toApiError(error)
      if (!apiError?.errors?.file) throw error

      const errors = { [field]: apiError.errors.file.map((message) => `${file.name}: ${message}`) }
      throw Object.assign(new Error(apiError.message), { data: { ...apiError, errors } })
    }
  }

  function releaseImages() {
    for (const url of urls.splice(0)) URL.revokeObjectURL(url)
    uploadedPaths.clear()
  }

  onScopeDispose(releaseImages)

  return { pickImages, getImagePath, releaseImages }
}
