import { useCallback, useState } from 'react';

import { getDisplayName } from '@/features/auth/auth.service';
import { useFocusData } from '@/hooks/use-focus-data';

import { PAGE_SIZE } from './journal.constants';
import { getEntry, getStats, listEntries } from './journal.service';

/**
 * Paged entry list. "Load more" raises the limit and refetches from the top,
 * so the list stays correct after edits or deletes made on other screens.
 */
export function useJournalList(favoritesOnly: boolean) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const load = useCallback(
    async () => ({ ...(await listEntries({ limit, favoritesOnly })), limit }),
    [limit, favoritesOnly],
  );
  const result = useFocusData(load);

  return {
    ...result,
    entries: result.data?.entries ?? [],
    hasMore: result.data?.hasMore ?? false,
    loadingMore: !!result.data && result.data.limit !== limit,
    loadMore: () => {
      if (result.data?.hasMore) setLimit((value) => value + PAGE_SIZE);
    },
  };
}

export function useJournalEntry(id: string) {
  const load = useCallback(() => getEntry(id), [id]);
  return useFocusData(load);
}

const RECENT_COUNT = 3;

export function useDashboardData(userId: string) {
  const load = useCallback(async () => {
    const [stats, recent, displayName] = await Promise.all([
      getStats(),
      listEntries({ limit: RECENT_COUNT }),
      getDisplayName(userId),
    ]);
    return { stats, recent: recent.entries, displayName };
  }, [userId]);
  return useFocusData(load);
}
