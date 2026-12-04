import { router } from 'expo-router';
import { useObserve } from 'expo-observe';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, type TextInputInstance } from 'react-native';

import AuthButton from '@/components/AuthButton';
import AuthInput from '@/components/AuthInput';
import AuthLayout from '@/components/AuthLayout';
import FormMessage from '@/components/FormMessage';
import { AutumnColors } from '@/constants/autumn';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useAuth } from '@/providers/AuthProvider';
import { hasErrors, MIN_PASSWORD_LENGTH, validateNewPassword } from '@/utils/validation';

/**
 * Opened from the password reset email. The link signs the user in with a
 * short-lived recovery session (web: read from the URL by supabase-js; native:
 * handled by the AuthProvider), which allows setting a new password here.
 */
export default function ResetPasswordScreen() {
  const { markInteractive } = useObserve();
  const { session, updatePassword, linkError } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const save = useAsyncAction();
  const confirmRef = useRef<TextInputInstance>(null);

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  if (!session) {
    return (
      <AuthLayout title="Reset Password" subtitle="This page opens from your reset email.">
        <FormMessage message={linkError} />
        <Text style={styles.body}>
          Open the link in the password reset email on this device, or request a new one.
        </Text>
        <AuthButton label="Request a New Link" onPress={() => router.replace('/forgot-password')} />
        <AuthButton
          label="Back to Login"
          variant="secondary"
          onPress={() => router.replace('/login')}
        />
      </AuthLayout>
    );
  }

  const handleSave = () => {
    const nextErrors = validateNewPassword(password, confirmPassword);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    void save.run(async () => {
      await updatePassword(password);
      router.replace('/dashboard');
    });
  };

  return (
    <AuthLayout title="Choose a New Password" subtitle="Make it something only you would know.">
      <FormMessage message={save.error} />
      <AuthInput
        label="New Password"
        secure
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          setErrors((current) => ({ ...current, password: undefined }));
        }}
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
        label="Confirm New Password"
        secure
        value={confirmPassword}
        onChangeText={(value) => {
          setConfirmPassword(value);
          setErrors((current) => ({ ...current, confirmPassword: undefined }));
        }}
        error={errors.confirmPassword}
        placeholder="Repeat your new password"
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={handleSave}
      />
      <AuthButton label="Save Password" onPress={handleSave} loading={save.pending} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  body: {
    marginBottom: 12,
    fontSize: 15,
    lineHeight: 23,
    color: AutumnColors.text,
    textAlign: 'center',
  },
});
