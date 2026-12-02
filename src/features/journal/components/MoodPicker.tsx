import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AutumnColors } from '@/constants/autumn';

import { MOODS } from '../journal.constants';
import type { Mood } from '../journal.types';

interface MoodPickerProps {
  value: Mood | null;
  onChange: (mood: Mood | null) => void;
}

/** Single-choice mood selector. Selecting the active mood again clears it (mood is optional). */
export default function MoodPicker({ value, onChange }: MoodPickerProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label} nativeID="mood-label">
        Mood <Text style={styles.optional}>(optional)</Text>
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabelledBy="mood-label">
        {MOODS.map((mood) => {
          const selected = value === mood.value;
          return (
            <Pressable
              key={mood.value}
              onPress={() => onChange(selected ? null : mood.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={mood.label}
              style={({ pressed }) => [
                styles.chip,
                selected && { backgroundColor: mood.tint, borderColor: mood.color },
                pressed && styles.pressed,
              ]}>
              <Text style={styles.emoji}>{mood.emoji}</Text>
              <Text style={[styles.chipText, selected && { color: mood.color }]}>{mood.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.text,
  },
  optional: {
    fontWeight: '400',
    color: AutumnColors.muted,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: AutumnColors.border,
    borderRadius: 999,
    backgroundColor: AutumnColors.card,
  },
  pressed: {
    opacity: 0.75,
  },
  emoji: {
    fontSize: 16,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.text,
  },
});
