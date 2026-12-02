import type { Mood, Tables } from '@/types/database';

export type { Mood };

export type JournalEntry = Tables<'journal_entries'>;

/** The fields shown in lists (no full content, to keep pages light). */
export type JournalEntrySummary = Pick<
  JournalEntry,
  'id' | 'title' | 'entry_date' | 'mood' | 'is_favorite' | 'created_at'
>;

export interface JournalPhoto {
  id: string;
  storagePath: string;
  /** Short-lived signed URL; null if the file could not be signed (e.g. missing). */
  url: string | null;
}

export interface JournalEntryWithPhotos extends JournalEntry {
  photos: JournalPhoto[];
}

/** What the create/edit form produces, before trimming and validation. */
export interface JournalEntryInput {
  title: string;
  content: string;
  entryDate: string;
  mood: Mood | null;
}

export interface JournalPage {
  entries: JournalEntrySummary[];
  hasMore: boolean;
}

export interface JournalStats {
  totalEntries: number;
  favoriteEntries: number;
  moodCounts: Partial<Record<Mood, number>>;
}

/** A photo chosen on the device that has not been uploaded yet. */
export interface PickedPhoto {
  /** Local key for lists. */
  key: string;
  uri: string;
  mimeType: string;
  fileSize: number | null;
  /** Web only: the picked File, which avoids re-fetching the blob URL. */
  file?: Blob;
}
