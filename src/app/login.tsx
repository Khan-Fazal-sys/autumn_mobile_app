import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import AuthButton from '@/components/AuthButton';
import AuthInput from '@/components/AuthInput';
import AuthLayout from '@/components/AuthLayout';
import { AutumnColors } from '@/constants/autumn';
import { useDemoSubmit } from '@/hooks/use-demo-submit';
import { hasErrors, validateEmail, validateRequired } from '@/utils/validation';

interface LoginErrors {
  email?: string;
  password?: string;
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const { loading, submit } = useDemoSubmit();
  const passwordRef = useRef<TextInputInstance>(null);

  const handleLogin = () => {
    const nextErrors: LoginErrors = {
      email: validateEmail(email),
      password: validateRequired(password, 'Please enter your password.'),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    // Demo only: any well-formed email and non-empty password signs in.
    submit(() => router.replace('/dashboard'));
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to continue your journey.">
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

      <View style={styles.optionsRow}>
        <Pressable
          onPress={() => setRememberMe((value) => !value)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: rememberMe }}
          hitSlop={6}
          style={styles.remember}>
          <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
            {rememberMe ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <Text style={styles.optionText}>Remember me</Text>
        </Pressable>

        <Pressable
          onPress={() => setNotice('Password reset is not available in this demo.')}
          accessibilityRole="link"
          hitSlop={6}>
          <Text style={styles.link}>Forgot password?</Text>
        </Pressable>
      </View>

      {notice ? (
        <Text style={styles.notice} accessibilityLiveRegion="polite">
          {notice}
        </Text>
      ) : null}

      <AuthButton label="Login" onPress={handleLogin} loading={loading} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don&apos;t have an account?</Text>
        <Pressable onPress={() => router.push('/register')} accessibilityRole="link" hitSlop={6}>
          <Text style={styles.link}>Register</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  remember: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#D8C2AE',
    borderRadius: 6,
    backgroundColor: AutumnColors.card,
  },
  checkboxChecked: {
    borderColor: AutumnColors.primary,
    backgroundColor: AutumnColors.primary,
  },
  checkmark: {
    fontSize: 13,
    lineHeight: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  optionText: {
    fontSize: 14,
    color: AutumnColors.text,
  },
  link: {
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.primary,
  },
  notice: {
    marginBottom: 8,
    fontSize: 13,
    color: AutumnColors.muted,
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
