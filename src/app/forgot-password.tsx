import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AuthButton from '@/components/AuthButton';
import AuthInput from '@/components/AuthInput';
import AuthLayout from '@/components/AuthLayout';
import FormMessage from '@/components/FormMessage';
import TextLink from '@/components/TextLink';
import { AutumnColors } from '@/constants/autumn';
import { useAsyncAction } from '@/hooks/use-async-action';
import { useAuth } from '@/providers/AuthProvider';
import { validateEmail } from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const { resetPassword, configError } = useAuth();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [sent, setSent] = useState(false);
  const request = useAsyncAction();

  const handleSubmit = () => {
    const error = validateEmail(email);
    setEmailError(error);
    if (error) return;

    void request.run(async () => {
      await resetPassword(email);
      setSent(true);
    });
  };

  return (
    <AuthLayout title="Reset Password" subtitle="We'll email you a link to choose a new one.">
      <FormMessage message={request.error} />
      {sent ? (
        // Same message whether or not the account exists, so emails can't be probed.
        <FormMessage
          tone="success"
          message={`If an account exists for ${email.trim()}, a reset link is on its way. Open it on this device.`}
        />
      ) : null}

      <AuthInput
        label="Email"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setEmailError(undefined);
        }}
        error={emailError}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={handleSubmit}
      />

      <AuthButton
        label={sent ? 'Send Again' : 'Send Reset Link'}
        onPress={handleSubmit}
        loading={request.pending}
        disabled={!!configError}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Remembered it?</Text>
        <TextLink label="Back to Login" onPress={() => router.dismissTo('/login')} />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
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
