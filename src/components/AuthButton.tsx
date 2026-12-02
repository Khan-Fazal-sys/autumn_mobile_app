import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { AutumnColors, AutumnRadius, AutumnShadows } from '@/constants/autumn';

interface AuthButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
}

export default function AuthButton({ label, onPress, loading = false }: AuthButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: loading, busy: loading }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, loading && styles.loading]}>
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: AutumnRadius.input,
    backgroundColor: AutumnColors.primary,
    boxShadow: AutumnShadows.soft,
  },
  pressed: {
    backgroundColor: '#B0512A',
    transform: [{ scale: 0.98 }],
  },
  loading: {
    opacity: 0.85,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
    color: '#FFFFFF',
  },
});
