const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;

/** Returns an error message, or undefined when the value is valid. */
export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (!value) return 'Please enter your email.';
  if (!EMAIL_PATTERN.test(value)) return 'Please enter a valid email address.';
  return undefined;
}

export function validateRequired(value: string, message: string): string | undefined {
  return value.trim() ? undefined : message;
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean);
}
