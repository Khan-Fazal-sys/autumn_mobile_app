import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AutumnColors, AutumnFonts, AutumnShadows } from '@/constants/autumn';

import { MOOD_BY_VALUE } from '../journal.constants';
import type { JournalEntrySummary } from '../journal.types';
import { formatEntryDate } from '../journal.utils';
import MoodBadge from './MoodBadge';

/** One entry in a list; opens the entry when pressed. */
export default function EntryCard({ entry }: { entry: JournalEntrySummary }) {
  const date = formatEntryDate(entry.entry_date, 'short');
  const mood = entry.mood ? `, mood ${MOOD_BY_VALUE[entry.mood].label}` : '';
  const favorite = entry.is_favorite ? ', favourite' : '';

  return (
    <Pressable
      onPress={() => router.push(`/journal/${entry.id}`)}
      accessibilityRole="link"
      accessibilityLabel={`${entry.title}, ${date}${mood}${favorite}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.topRow}>
        <Text style={styles.date}>{date}</Text>
        {entry.is_favorite ? <Text style={styles.star}>★</Text> : null}
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {entry.title}
      </Text>
      <MoodBadge mood={entry.mood} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
    padding: 18,
    borderRadius: 20,
    backgroundColor: AutumnColors.card,
    boxShadow: AutumnShadows.soft,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  date: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
    color: AutumnColors.muted,
  },
  star: {
    fontSize: 18,
    color: AutumnColors.accent,
  },
  title: {
    fontFamily: AutumnFonts.heading,
    fontSize: 22,
    lineHeight: 27,
    color: AutumnColors.text,
  },
});
