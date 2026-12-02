import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Database } from '@/types/database';

import { authStorage } from './session-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

function validateConfig(): string | null {
  const missing = [
    !supabaseUrl && 'EXPO_PUBLIC_SUPABASE_URL',
    !supabasePublishableKey && 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  ].filter(Boolean);

  if (missing.length > 0) {
    return `Missing ${missing.join(' and ')}. Add ${missing.length > 1 ? 'them' : 'it'} to .env.local and restart the dev server.`;
  }
  if (!/^https?:\/\/[^\s]+$/.test(supabaseUrl)) {
    return 'EXPO_PUBLIC_SUPABASE_URL must be a full URL, e.g. https://your-project.supabase.co';
  }
  return null;
}

/** Null when configured; otherwise a message the app shows instead of crashing. */
export const supabaseConfigError = validateConfig();

/** True while rendering on the web server, where there is no user session. */
const isServer = Platform.OS === 'web' && typeof window === 'undefined';

/**
 * Web: the URL fragment as the page was opened, captured before supabase-js
 * reads (and may clear) it. Email links put tokens or errors here.
 */
export const initialUrlHash =
  Platform.OS === 'web' && !isServer ? window.location.hash.slice(1) : '';

/**
 * The single Supabase client for the app. When the environment is not
 * configured it is created against a placeholder URL so imports never throw;
 * the AuthProvider checks `supabaseConfigError` and never calls it in that case.
 */
export const supabase = createClient<Database>(
  supabaseConfigError ? 'http://supabase.invalid' : supabaseUrl,
  supabaseConfigError ? 'not-configured' : supabasePublishableKey,
  {
    auth: {
      storage: authStorage,
      persistSession: !isServer,
      autoRefreshToken: !isServer,
      // Web: pick up the session from email verification / password reset links.
      // Native has no page URL; deep links are handled in the AuthProvider.
      detectSessionInUrl: Platform.OS === 'web' && !isServer,
    },
  },
);

// On native, only refresh tokens while the app is in the foreground.
// (On the web, supabase-js already reacts to tab visibility itself.)
if (Platform.OS !== 'web' && !supabaseConfigError) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      void supabase.auth.startAutoRefresh();
    } else {
      void supabase.auth.stopAutoRefresh();
    }
  });
}
