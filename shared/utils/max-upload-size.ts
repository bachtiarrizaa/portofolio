const DEFAULT_MAX_UPLOAD_SIZE_MB = 5

export function parseMaxUploadSizeMb(value: unknown) {
  const sizeMb = Number(value)

  return sizeMb > 0 ? sizeMb : DEFAULT_MAX_UPLOAD_SIZE_MB
}
