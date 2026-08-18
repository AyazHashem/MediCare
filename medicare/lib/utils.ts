export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return "Unexpected error"
}

export function isValidDateString(value: string): boolean {
  if (!value) {
    return false
  }

  return !Number.isNaN(Date.parse(value))
}

const PHONE_PATTERN = /^[+]?[()\d\s-]{7,20}$/

export function isValidPhoneNumber(value: string): boolean {
  if (!value) {
    return false
  }

  const digitCount = value.replace(/\D/g, "").length
  return PHONE_PATTERN.test(value) && digitCount >= 7
}
