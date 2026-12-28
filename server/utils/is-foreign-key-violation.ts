const FOREIGN_KEY_VIOLATIONS = ['23503', '23001']

export function isForeignKeyViolation(error: unknown): boolean {
  if (!(error instanceof Error)) return false

  return (
    ('code' in error && FOREIGN_KEY_VIOLATIONS.includes(String(error.code))) ||
    isForeignKeyViolation(error.cause)
  )
}
