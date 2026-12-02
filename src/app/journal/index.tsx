import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AuthButton from '@/components/AuthButton';
import FormMessage from '@/components/FormMessage';
import { AutumnColors } from '@/constants/autumn';
import EntryCard from '@/features/journal/components/EntryCard';
import JournalScreen from '@/features/journal/components/JournalScreen';
import StateView from '@/features/journal/components/StateView';
import { useJournalList } from '@/features/journal/journal.hooks';

function FilterTab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={[styles.tab, active && styles.tabActive]}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

export default function JournalListScreen() {
  const { filter } = useLocalSearchParams<{ filter?: string }>();
  const favoritesOnly = filter === 'favorites';
  const list = useJournalList(favoritesOnly);
  const insets = useSafeAreaInsets();

  const newEntryButton = (
    <Pressable
      onPress={() => router.push('/journal/new')}
      accessibilityRole="button"
      accessibilityLabel="Write a new entry"
      style={({ pressed }) => [styles.newButton, pressed && styles.pressed]}>
      <Text style={styles.newButtonText}>+ New</Text>
    </Pressable>
  );

  let body;
  if (list.loading) {
    body = <StateView kind="loading" />;
  } else if (list.error && !list.data) {
    body = <StateView kind="error" message={list.error} onRetry={list.reload} />;
  } else {
    body = (
      <FlatList
        data={list.entries}
        keyExtractor={(entry) => entry.id}
        renderItem={({ item }) => <EntryCard entry={item} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 32 }]}
        ListHeaderComponent={<FormMessage message={list.error} />}
        ListEmptyComponent={
          favoritesOnly ? (
            <StateView
              kind="empty"
              title="No favourites yet"
              message="Tap the star on any entry to keep it here."
            />
          ) : (
            <StateView
              kind="empty"
              title="Your journal is empty"
              message="Every story starts with a single page. Write your first entry."
              actionLabel="Write First Entry"
              onAction={() => router.push('/journal/new')}
            />
          )
        }
        ListFooterComponent={
          list.hasMore ? (
            <View style={styles.footer}>
              {list.loadingMore ? (
                <ActivityIndicator color={AutumnColors.primary} />
              ) : (
                <AuthButton label="Load More" variant="secondary" onPress={list.loadMore} />
              )}
            </View>
          ) : undefined
        }
      />
    );
  }

  return (
    <JournalScreen
      title={favoritesOnly ? 'Favourites' : 'Your Journal'}
      headerRight={newEntryButton}
      scroll={false}>
      <View style={styles.tabs} accessibilityRole="tablist">
        <FilterTab
          label="All entries"
          active={!favoritesOnly}
          onPress={() => router.setParams({ filter: undefined })}
        />
        <FilterTab
          label="★ Favourites"
          active={favoritesOnly}
          onPress={() => router.setParams({ filter: 'favorites' })}
        />
      </View>
      {body}
    </JournalScreen>
  );
}

const styles = StyleSheet.create({
  newButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: AutumnColors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  newButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  tab: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: AutumnColors.border,
    backgroundColor: AutumnColors.card,
  },
  tabActive: {
    borderColor: AutumnColors.primary,
    backgroundColor: '#FBE4D8',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.muted,
  },
  tabTextActive: {
    color: AutumnColors.primary,
  },
  listContent: {
    flexGrow: 1,
    paddingTop: 4,
  },
  separator: {
    height: 12,
  },
  footer: {
    paddingVertical: 16,
  },
});
