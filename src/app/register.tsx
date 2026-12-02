import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import AuthButton from '@/components/AuthButton';
import AuthInput from '@/components/AuthInput';
import AuthLayout from '@/components/AuthLayout';
import { AutumnColors } from '@/constants/autumn';
import { useDemoSubmit } from '@/hooks/use-demo-submit';
import {
  hasErrors,
  MIN_PASSWORD_LENGTH,
  validateEmail,
  validateRequired,
} from '@/utils/validation';

type Field = 'name' | 'email' | 'password' | 'confirmPassword';
type RegisterErrors = Partial<Record<Field, string>>;

export default function RegisterScreen() {
  const [values, setValues] = useState<Record<Field, string>>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const { loading, submit } = useDemoSubmit();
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
      name: validateRequired(name, 'Please enter your full name.'),
      email: validateEmail(email),
      password: !password
        ? 'Please create a password.'
        : password.length < MIN_PASSWORD_LENGTH
          ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
          : undefined,
      confirmPassword: !confirmPassword
        ? 'Please confirm your password.'
        : confirmPassword !== password
          ? 'Passwords do not match.'
          : undefined,
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    // Demo only: no account is created. Clear Login off the stack so Back
    // from the Dashboard doesn't return to the auth screens.
    submit(() => {
      if (router.canDismiss()) router.dismissAll();
      router.replace('/dashboard');
    });
  };

  return (
    <AuthLayout title="Create Account" subtitle="Start your autumn journey.">
      <AuthInput
        label="Full Name"
        value={values.name}
        onChangeText={update('name')}
        error={errors.name}
        placeholder="Your name"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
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

      <AuthButton label="Create Account" onPress={handleRegister} loading={loading} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account?</Text>
        <Pressable onPress={() => router.dismissTo('/login')} accessibilityRole="link" hitSlop={6}>
          <Text style={styles.link}>Login</Text>
        </Pressable>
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
  link: {
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.primary,
  },
});
