import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AuthButton from '@/components/AuthButton';
import FormMessage from '@/components/FormMessage';
import { AutumnColors, AutumnFonts, AutumnRadius, AutumnShadows } from '@/constants/autumn';
import FavoriteButton from '@/features/journal/components/FavoriteButton';
import JournalScreen, { goBack } from '@/features/journal/components/JournalScreen';
import MoodBadge from '@/features/journal/components/MoodBadge';
import PhotoGallery from '@/features/journal/components/PhotoGallery';
import StateView from '@/features/journal/components/StateView';
import { useJournalEntry } from '@/features/journal/journal.hooks';
import { deleteEntry, setFavorite } from '@/features/journal/journal.service';
import { formatEntryDate, formatTimestamp } from '@/features/journal/journal.utils';
import { useAsyncAction } from '@/hooks/use-async-action';
import { confirmAction } from '@/utils/confirm';

export default function EntryDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: entry, error, loading, reload } = useJournalEntry(id);
  // Optimistic favourite state while the update is saving.
  const [favoriteOverride, setFavoriteOverride] = useState<boolean | null>(null);
  const favorite = useAsyncAction();
  const remove = useAsyncAction();

  if (loading) {
    return (
      <JournalScreen title="Entry" backTo="/journal">
        <StateView kind="loading" />
      </JournalScreen>
    );
  }
  if (error && !entry) {
    return (
      <JournalScreen title="Entry" backTo="/journal">
        <StateView kind="error" message={error} onRetry={reload} />
      </JournalScreen>
    );
  }
  if (!entry) {
    return (
      <JournalScreen title="Entry" backTo="/journal">
        <StateView
          kind="empty"
          title="Entry not found"
          message="It may have been deleted, or the link is not quite right."
          actionLabel="Back to Journal"
          onAction={() => router.replace('/journal')}
        />
      </JournalScreen>
    );
  }

  const isFavorite = favoriteOverride ?? entry.is_favorite;

  const toggleFavorite = () => {
    const next = !isFavorite;
    setFavoriteOverride(next);
    void favorite
      .run(async () => {
        await setFavorite(entry.id, next);
        reload();
      })
      .then((ok) => {
        if (!ok) setFavoriteOverride(null);
      });
  };

  const handleDelete = async () => {
    const confirmed = await confirmAction(
      'Delete this entry?',
      `"${entry.title}" and its photos will be permanently deleted.`,
      'Delete',
    );
    if (!confirmed) return;
    void remove.run(async () => {
      await deleteEntry(entry.id);
      goBack('/journal');
    });
  };

  const edited = entry.updated_at !== entry.created_at;

  return (
    <JournalScreen
      title="Entry"
      backTo="/journal"
      headerRight={
        <FavoriteButton isFavorite={isFavorite} onToggle={toggleFavorite} pending={favorite.pending} />
      }>
      <FormMessage message={favorite.error ?? remove.error} />

      <View style={styles.card}>
        <Text style={styles.date}>{formatEntryDate(entry.entry_date)}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {entry.title}
        </Text>
        <MoodBadge mood={entry.mood} />
        <Text style={styles.content} selectable>
          {entry.content}
        </Text>
        <PhotoGallery photos={entry.photos} />
        <View style={styles.meta}>
          <Text style={styles.metaText}>Written {formatTimestamp(entry.created_at)}</Text>
          {edited ? <Text style={styles.metaText}>Edited {formatTimestamp(entry.updated_at)}</Text> : null}
        </View>
      </View>

      <View style={styles.actions}>
        <AuthButton
          label="Edit Entry"
          onPress={() => router.push({ pathname: '/journal/edit/[id]', params: { id: entry.id } })}
          disabled={remove.pending}
          style={styles.action}
        />
        <AuthButton
          label="Delete"
          variant="danger"
          onPress={handleDelete}
          loading={remove.pending}
          style={styles.action}
        />
      </View>
    </JournalScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 22,
    borderRadius: AutumnRadius.card,
    backgroundColor: AutumnColors.card,
    boxShadow: AutumnShadows.soft,
  },
  date: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: AutumnColors.accent,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: AutumnFonts.heading,
    fontSize: 34,
    lineHeight: 40,
    color: AutumnColors.text,
  },
  content: {
    marginTop: 4,
    fontSize: 17,
    lineHeight: 28,
    color: AutumnColors.text,
  },
  meta: {
    gap: 2,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: AutumnColors.border,
  },
  metaText: {
    fontSize: 13,
    color: AutumnColors.muted,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  action: {
    flexGrow: 1,
    flexBasis: 140,
  },
});
