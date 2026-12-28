import type { UploadExtension } from '#shared/types/upload'

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const JPG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff])

export function detectFileExtension(content: Buffer): UploadExtension | null {
  if (content.toString('latin1', 0, 5) === '%PDF-') return 'pdf'
  if (content.subarray(0, 3).equals(JPG_SIGNATURE)) return 'jpg'
  if (content.subarray(0, 8).equals(PNG_SIGNATURE)) return 'png'
  if (content.toString('latin1', 0, 4) === 'RIFF' && content.toString('latin1', 8, 12) === 'WEBP') {
    return 'webp'
  }

  return null
}
