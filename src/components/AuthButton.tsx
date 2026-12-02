import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AutumnColors, AutumnRadius, AutumnShadows } from '@/constants/autumn';

type Variant = 'primary' | 'secondary' | 'danger';

interface AuthButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  style?: StyleProp<ViewStyle>;
}

/** The app's standard button (used by the auth and journal screens). */
export default function AuthButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}: AuthButtonProps) {
  const inactive = disabled || loading;
  const spinnerColor = variant === 'primary' ? '#FFFFFF' : AutumnColors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && styles[`${variant}Pressed`],
        pressed && styles.pressed,
        inactive && styles.inactive,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <Text style={[styles.label, styles[`${variant}Label`]]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    marginTop: 8,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: AutumnRadius.input,
  },
  primary: {
    backgroundColor: AutumnColors.primary,
    boxShadow: AutumnShadows.soft,
  },
  primaryPressed: {
    backgroundColor: '#B0512A',
  },
  secondary: {
    borderWidth: 1.5,
    borderColor: AutumnColors.border,
    backgroundColor: AutumnColors.card,
  },
  secondaryPressed: {
    backgroundColor: '#FFF3E6',
  },
  danger: {
    borderWidth: 1.5,
    borderColor: '#F1C4BF',
    backgroundColor: '#FDF0EE',
  },
  dangerPressed: {
    backgroundColor: '#FAE1DD',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  inactive: {
    opacity: 0.6,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  primaryLabel: {
    color: '#FFFFFF',
  },
  secondaryLabel: {
    color: AutumnColors.text,
  },
  dangerLabel: {
    color: AutumnColors.error,
  },
});
