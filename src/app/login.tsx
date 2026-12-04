import { router } from 'expo-router';
import { useObserve } from 'expo-observe';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import AuthButton from '@/components/AuthButton';
import AuthInput from '@/components/AuthInput';
import AuthLayout from '@/components/AuthLayout';
import FormMessage from '@/components/FormMessage';
import TextLink from '@/components/TextLink';
import { AutumnColors } from '@/constants/autumn';
import { useAsyncAction } from '@/hooks/use-async-action';
import { AppError, getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/AuthProvider';
import { hasErrors, validateEmail, validateRequired } from '@/utils/validation';

interface LoginErrors {
  email?: string;
  password?: string;
}

export default function LoginScreen() {
  const { markInteractive } = useObserve();
  const { signIn, resendVerification, configError, linkError, clearLinkError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const login = useAsyncAction();
  const resend = useAsyncAction();
  const passwordRef = useRef<TextInputInstance>(null);

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  const handleLogin = () => {
    const nextErrors: LoginErrors = {
      email: validateEmail(email),
      password: validateRequired(password, 'Please enter your password.'),
    };
    setErrors(nextErrors);
    setNotice(null);
    clearLinkError();
    if (hasErrors(nextErrors)) return;

    // On success the auth guard in the root layout moves to the Dashboard.
    void login.run(async () => {
      try {
        await signIn(email, password);
      } catch (error) {
        setNeedsConfirmation(error instanceof AppError && error.code === 'email_not_confirmed');
        throw error;
      }
    });
  };

  const handleResend = () => {
    void resend.run(async () => {
      try {
        await resendVerification(email);
        setNotice(`We sent a new confirmation link to ${email.trim()}.`);
      } catch (error) {
        setNotice(getErrorMessage(error));
      }
    });
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to continue your journey.">
      <FormMessage message={linkError} />
      <FormMessage message={login.error} />
      {needsConfirmation ? (
        <View style={styles.inlineAction}>
          <TextLink
            label={resend.pending ? 'Sending…' : 'Resend confirmation email'}
            onPress={handleResend}
            disabled={resend.pending}
          />
        </View>
      ) : null}
      <FormMessage message={notice} tone="info" />

      <AuthInput
        label="Email"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
        }}
        error={errors.email}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        submitBehavior="submit"
      />
      <AuthInput
        ref={passwordRef}
        label="Password"
        secure
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
        }}
        error={errors.password}
        placeholder="Your password"
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={handleLogin}
      />

      <View style={styles.forgotRow}>
        <TextLink label="Forgot password?" onPress={() => router.push('/forgot-password')} />
      </View>

      <AuthButton
        label="Login"
        onPress={handleLogin}
        loading={login.pending}
        disabled={!!configError}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don&apos;t have an account?</Text>
        <TextLink label="Register" onPress={() => router.push('/register')} />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  inlineAction: {
    marginTop: -8,
    marginBottom: 16,
  },
  forgotRow: {
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    color: AutumnColors.muted,
  },
});
