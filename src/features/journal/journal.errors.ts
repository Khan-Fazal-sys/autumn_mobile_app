import { AppError } from '@/lib/errors';

interface SupabaseLikeError {
  code?: string;
  message?: string;
  status?: number;
  statusCode?: string;
}

/**
 * Maps database / storage errors to user-facing messages, without leaking
 * internal details. The database (RLS, constraints, triggers) is the authority;
 * these messages just explain its refusals.
 */
export function toJournalError(error: SupabaseLikeError | null, fallback: string): AppError {
  const code = error?.code ?? '';
  const message = error?.message ?? '';

  if (code === 'PGRST301' || code === 'PGRST303' || /jwt expired/i.test(message)) {
    return new AppError('Your session has expired. Please sign in again.', 'session_expired');
  }
  if (code === '42501' || error?.statusCode === '403' || error?.status === 403) {
    return new AppError('You do not have permission to do that.', 'forbidden');
  }
  if (code === 'P0001' && /at most 3 photos/i.test(message)) {
    return new AppError('An entry can have at most 3 photos.', 'photo_limit');
  }
  if (code === '23514') {
    return new AppError('Some of the details are not valid. Please check and try again.', 'invalid');
  }
  if (/payload too large|maximum allowed size|exceeded the maximum/i.test(message)) {
    return new AppError('That photo is too large. Photos can be up to 5 MB.', 'too_large');
  }
  if (/mime type .* is not supported|invalid_mime_type/i.test(message)) {
    return new AppError('That file type is not supported. Use JPEG, PNG, WebP or HEIC.', 'bad_type');
  }
  if (/failed to fetch|network request failed|load failed/i.test(message)) {
    return new AppError('Could not reach the server. Check your connection and try again.', 'network');
  }
  return new AppError(fallback);
}
