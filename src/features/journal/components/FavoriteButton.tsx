import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { AutumnColors } from '@/constants/autumn';

interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  pending?: boolean;
}

export default function FavoriteButton({ isFavorite, onToggle, pending = false }: FavoriteButtonProps) {
  return (
    <Pressable
      onPress={onToggle}
      disabled={pending}
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
      accessibilityState={{ selected: isFavorite, busy: pending }}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      {pending ? (
        <ActivityIndicator color={AutumnColors.accent} />
      ) : (
        <Text style={[styles.star, isFavorite && styles.active]}>{isFavorite ? '★' : '☆'}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  star: {
    fontSize: 26,
    color: AutumnColors.muted,
  },
  active: {
    color: AutumnColors.accent,
  },
});
