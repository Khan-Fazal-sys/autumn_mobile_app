import type { Session, User } from '@supabase/supabase-js';

export type { Session, User };

export interface SignUpInput {
  displayName: string;
  email: string;
  password: string;
}

export interface SignUpResult {
  /** True when Supabase requires the user to confirm their email before signing in. */
  needsEmailConfirmation: boolean;
}

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  /** True until the stored session has been restored on app start. */
  isLoading: boolean;
  /** Set when Supabase environment variables are missing or invalid. */
  configError: string | null;
  /** Error carried back by an email verification or password reset link. */
  linkError: string | null;
  clearLinkError: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
}
