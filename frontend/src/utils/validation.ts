export type FieldErrors<T extends string> = Partial<Record<T, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateName(value: string, label: string): string | undefined {
  const length = value.trim().length
  if (length === 0) return `${label} is required`
  if (length < 2 || length > 50) return `${label} must be between 2 and 50 characters`
}

export function validateEmail(value: string): string | undefined {
  const email = value.trim()
  if (email.length === 0) return 'Email is required'
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return 'Enter a valid email address'
}

export function validateNewPassword(value: string): string | undefined {
  if (value.length === 0) return 'Password is required'
  if (value.length < 12 || value.length > 72) return 'Password must contain 12 to 72 characters'
}
