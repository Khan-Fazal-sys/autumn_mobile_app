import { Pressable, StyleSheet, Text } from 'react-native';

import { AutumnColors } from '@/constants/autumn';

interface TextLinkProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export default function TextLink({ label, onPress, disabled = false }: TextLinkProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="link"
      accessibilityState={{ disabled }}
      hitSlop={8}>
      {({ pressed }) => (
        <Text style={[styles.link, (pressed || disabled) && styles.dim]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.primary,
  },
  dim: {
    opacity: 0.6,
  },
});
