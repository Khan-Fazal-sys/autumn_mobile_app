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

/** Checks a new password and its confirmation (Register and Reset Password). */
export function validateNewPassword(
  password: string,
  confirmPassword: string,
): { password?: string; confirmPassword?: string } {
  return {
    password: !password
      ? 'Please create a password.'
      : password.length < MIN_PASSWORD_LENGTH
        ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
        : undefined,
    confirmPassword: !confirmPassword
      ? 'Please confirm your password.'
      : confirmPassword !== password
        ? 'Passwords do not match.'
        : undefined,
  };
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean);
}
