import { StyleSheet, Text, View } from 'react-native';

import { MOOD_BY_VALUE } from '../journal.constants';
import type { Mood } from '../journal.types';

export default function MoodBadge({ mood }: { mood: Mood | null }) {
  if (!mood) return null;
  const option = MOOD_BY_VALUE[mood];

  return (
    <View
      style={[styles.badge, { backgroundColor: option.tint }]}
      accessibilityLabel={`Mood: ${option.label}`}>
      <Text style={styles.emoji}>{option.emoji}</Text>
      <Text style={[styles.label, { color: option.color }]}>{option.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  emoji: {
    fontSize: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
