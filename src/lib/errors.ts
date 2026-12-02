/** An error whose message is safe and friendly enough to show in the UI. */
export class AppError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
  }
}

/** Message to show for any caught value; never surfaces raw tokens or internals. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error && /network request failed|failed to fetch|load failed/i.test(error.message)) {
    return 'Could not reach the server. Check your connection and try again.';
  }
  return fallback;
}
