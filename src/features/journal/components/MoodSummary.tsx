import { StyleSheet, Text, View } from 'react-native';

import { AutumnColors } from '@/constants/autumn';

import { MOODS } from '../journal.constants';
import type { JournalStats } from '../journal.types';

/** Horizontal bars showing how often each mood was recorded. */
export default function MoodSummary({ moodCounts }: { moodCounts: JournalStats['moodCounts'] }) {
  const total = MOODS.reduce((sum, mood) => sum + (moodCounts[mood.value] ?? 0), 0);

  if (total === 0) {
    return (
      <Text style={styles.empty}>
        Moods you record with your entries will gather here, like leaves in a pile.
      </Text>
    );
  }

  return (
    <View style={styles.list}>
      {MOODS.map((mood) => {
        const count = moodCounts[mood.value] ?? 0;
        const percent = Math.round((count / total) * 100);
        return (
          <View
            key={mood.value}
            style={styles.row}
            accessible
            accessibilityLabel={`${mood.label}: ${count} ${count === 1 ? 'entry' : 'entries'}, ${percent} percent`}>
            <Text style={styles.label}>
              {mood.emoji} {mood.label}
            </Text>
            <View style={styles.track}>
              <View
                style={[styles.bar, { width: `${Math.max(percent, count ? 4 : 0)}%`, backgroundColor: mood.color }]}
              />
            </View>
            <Text style={styles.count}>{count}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  label: {
    width: 118,
    fontSize: 14,
    color: AutumnColors.text,
  },
  track: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F4E9DD',
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 5,
  },
  count: {
    width: 28,
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.muted,
    textAlign: 'right',
  },
  empty: {
    fontSize: 15,
    lineHeight: 22,
    color: AutumnColors.muted,
  },
});
