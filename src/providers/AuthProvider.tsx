import * as Linking from 'expo-linking';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import * as authService from '@/features/auth/auth.service';
import type { AuthContextValue, Session } from '@/features/auth/auth.types';
import { supabase, supabaseConfigError } from '@/lib/supabase';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  // Without configuration there is no session to restore, so don't wait for one.
  const [isLoading, setIsLoading] = useState(!supabaseConfigError);
  // Web reads the email-link error once from the URL the page opened with.
  // (Only rendered after auth loads, so this can't cause a hydration mismatch.)
  const [linkError, setLinkError] = useState<string | null>(() =>
    Platform.OS === 'web' && !supabaseConfigError ? authService.readInitialLinkError() : null,
  );
  const linkingUrl = Linking.useLinkingURL();

  // Restore the stored session and follow every later change (sign in/out,
  // token refresh, expiry). INITIAL_SESSION fires once the stored session is read.
  useEffect(() => {
    if (supabaseConfigError) return;

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Native: email verification and password reset links open the app with the
  // session in the URL. (On web, supabase-js reads it from the page URL itself.)
  useEffect(() => {
    if (supabaseConfigError || Platform.OS === 'web' || !linkingUrl) return;
    if (!linkingUrl.includes('access_token') && !linkingUrl.includes('error_description')) return;

    let active = true;
    void authService.createSessionFromUrl(linkingUrl).then((message) => {
      if (active && message) setLinkError(message);
    });
    return () => {
      active = false;
    };
  }, [linkingUrl]);

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    isLoading,
    configError: supabaseConfigError,
    linkError,
    clearLinkError: () => setLinkError(null),
    signIn: authService.signIn,
    signUp: authService.signUp,
    signOut: authService.signOut,
    resetPassword: authService.resetPassword,
    updatePassword: authService.updatePassword,
    resendVerification: authService.resendVerification,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
