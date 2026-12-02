import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import AuthButton from '@/components/AuthButton';
import AuthInput from '@/components/AuthInput';
import AuthLayout from '@/components/AuthLayout';
import FormMessage from '@/components/FormMessage';
import TextLink from '@/components/TextLink';
import { AutumnColors } from '@/constants/autumn';
import { useAsyncAction } from '@/hooks/use-async-action';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/AuthProvider';
import {
  hasErrors,
  MIN_PASSWORD_LENGTH,
  validateEmail,
  validateNewPassword,
  validateRequired,
} from '@/utils/validation';

type Field = 'name' | 'email' | 'password' | 'confirmPassword';
type RegisterErrors = Partial<Record<Field, string>>;

const MAX_NAME_LENGTH = 80;

export default function RegisterScreen() {
  const { signUp, resendVerification, configError } = useAuth();
  const [values, setValues] = useState<Record<Field, string>>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const register = useAsyncAction();
  const resend = useAsyncAction();
  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const update = (field: Field) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleRegister = () => {
    const { name, email, password, confirmPassword } = values;
    const nextErrors: RegisterErrors = {
      name:
        validateRequired(name, 'Please enter your name.') ??
        (name.trim().length > MAX_NAME_LENGTH
          ? `Name must be ${MAX_NAME_LENGTH} characters or fewer.`
          : undefined),
      email: validateEmail(email),
      ...validateNewPassword(password, confirmPassword),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    void register.run(async () => {
      const result = await signUp({ displayName: name, email, password });
      // Without email confirmation Supabase signs the user in straight away and
      // the auth guard moves to the Dashboard. Otherwise ask them to check email.
      if (result.needsEmailConfirmation) setSentTo(email.trim());
    });
  };

  const handleResend = () => {
    if (!sentTo) return;
    void resend.run(async () => {
      try {
        await resendVerification(sentTo);
        setNotice('A new confirmation link is on its way.');
      } catch (error) {
        setNotice(getErrorMessage(error));
      }
    });
  };

  if (sentTo) {
    return (
      <AuthLayout title="Check Your Email" subtitle="One last step before your journal opens.">
        <Text style={styles.body}>
          We sent a confirmation link to <Text style={styles.bold}>{sentTo}</Text>. Open it on
          this device to activate your account, then sign in.
        </Text>
        <FormMessage message={notice} tone="info" />
        <AuthButton label="Back to Login" onPress={() => router.dismissTo('/login')} />
        <View style={styles.footer}>
          <Text style={styles.footerText}>Didn&apos;t get it?</Text>
          <TextLink
            label={resend.pending ? 'Sending…' : 'Resend email'}
            onPress={handleResend}
            disabled={resend.pending}
          />
        </View>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create Account" subtitle="Start your autumn journey.">
      <FormMessage message={register.error} />

      <AuthInput
        label="Display Name"
        value={values.name}
        onChangeText={update('name')}
        error={errors.name}
        placeholder="What should we call you?"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={MAX_NAME_LENGTH}
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
        submitBehavior="submit"
      />
      <AuthInput
        ref={emailRef}
        label="Email"
        value={values.email}
        onChangeText={update('email')}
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
        value={values.password}
        onChangeText={update('password')}
        error={errors.password}
        placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
        submitBehavior="submit"
      />
      <AuthInput
        ref={confirmRef}
        label="Confirm Password"
        secure
        value={values.confirmPassword}
        onChangeText={update('confirmPassword')}
        error={errors.confirmPassword}
        placeholder="Repeat your password"
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={handleRegister}
      />

      <AuthButton
        label="Create Account"
        onPress={handleRegister}
        loading={register.pending}
        disabled={!!configError}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account?</Text>
        <TextLink label="Login" onPress={() => router.dismissTo('/login')} />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  body: {
    marginBottom: 20,
    fontSize: 15,
    lineHeight: 23,
    color: AutumnColors.text,
    textAlign: 'center',
  },
  bold: {
    fontWeight: '700',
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
