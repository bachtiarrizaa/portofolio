import type { ProjectFormImage } from '../form'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export type PickImages = (files: File[]) => { images: ProjectFormImage[]; errors: string[] }

export function useImagePicker() {
  const { maxSizeMb } = useUpload()
  const urls: string[] = []

  const pickImages: PickImages = (files) => {
    const images: ProjectFormImage[] = []
    const errors: string[] = []

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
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

  function releaseImages() {
    for (const url of urls.splice(0)) URL.revokeObjectURL(url)
  }

  onScopeDispose(releaseImages)

  return { pickImages, releaseImages }
}
