import { AuthError } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';

import { AppError } from '@/lib/errors';
import { initialUrlHash, supabase } from '@/lib/supabase';

import type { SignUpInput, SignUpResult } from './auth.types';

/** Turns Supabase Auth errors into messages that are safe to show users. */
function toAppError(error: unknown): AppError {
  if (error instanceof AuthError) {
    switch (error.code) {
      case 'invalid_credentials':
        return new AppError('Incorrect email or password.', error.code);
      case 'email_not_confirmed':
        return new AppError('Please confirm your email address before signing in.', error.code);
      case 'user_already_exists':
      case 'email_exists':
        return new AppError('An account with this email already exists.', error.code);
      case 'weak_password':
        return new AppError('Please choose a stronger password.', error.code);
      case 'same_password':
        return new AppError('Your new password must be different from the old one.', error.code);
      case 'over_email_send_rate_limit':
      case 'over_request_rate_limit':
        return new AppError('Too many attempts. Please wait a moment and try again.', error.code);
      case 'session_not_found':
      case 'session_expired':
      case 'refresh_token_not_found':
        return new AppError('Your session has expired. Please sign in again.', error.code);
    }
    if (error.status === 0 || error.name === 'AuthRetryableFetchError') {
      return new AppError('Could not reach the server. Check your connection and try again.');
    }
  }
  return new AppError('Something went wrong. Please try again.');
}

/** Where email links should send the user back to (web origin or the app's deep link). */
const redirectUrl = (path: string) => Linking.createURL(path);

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw toAppError(error);
}

export async function signUp({ displayName, email, password }: SignUpInput): Promise<SignUpResult> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      // Read by the handle_new_user() database trigger to create the profile.
      data: { display_name: displayName.trim() },
      emailRedirectTo: redirectUrl('/login'),
    },
  });
  if (error) throw toAppError(error);
  return { needsEmailConfirmation: !data.session };
}

export async function signOut(): Promise<void> {
  // 'local' signs out this device only, and clears the stored session even offline.
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw toAppError(error);
}

export async function resetPassword(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: redirectUrl('/reset-password'),
  });
  if (error) throw toAppError(error);
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw toAppError(error);
}

export async function resendVerification(email: string): Promise<void> {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim(),
    options: { emailRedirectTo: redirectUrl('/login') },
  });
  if (error) throw toAppError(error);
}

/**
 * Native only: email links open the app with the session in the URL fragment
 * (#access_token=…&refresh_token=…). Returns an error message if the link
 * carried one (e.g. expired), otherwise null.
 */
export async function createSessionFromUrl(url: string): Promise<string | null> {
  const hashIndex = url.indexOf('#');
  if (hashIndex === -1) return null;

  const params = new URLSearchParams(url.slice(hashIndex + 1));
  const errorDescription = params.get('error_description');
  if (errorDescription) {
    return params.get('error_code') === 'otp_expired'
      ? 'This link has expired. Please request a new one.'
      : 'This link is invalid. Please request a new one.';
  }

  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) return null;

  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  return error ? 'This link is invalid or has expired. Please request a new one.' : null;
}

/** Web only: an error left in the page URL by an expired or invalid email link. */
export function readInitialLinkError(): string | null {
  if (!initialUrlHash) return null;
  const params = new URLSearchParams(initialUrlHash);
  if (!params.get('error_description')) return null;
  return params.get('error_code') === 'otp_expired'
    ? 'This link has expired. Please request a new one.'
    : 'This link is invalid. Please request a new one.';
}

export async function getDisplayName(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', userId)
    .maybeSingle();
  if (error) return null;
  return data?.display_name ?? null;
}
