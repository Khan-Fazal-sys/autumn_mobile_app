import { AppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { Json } from '@/types/database';

import { isMood } from './journal.constants';
import { toJournalError } from './journal.errors';
import type {
  JournalEntry,
  JournalEntryInput,
  JournalEntryWithPhotos,
  JournalPage,
  JournalStats,
} from './journal.types';
import { validateEntryInput } from './journal.utils';
import { deletePhotos, signPhotos } from './media.service';

/*
 * All reads and writes go through Row Level Security: queries never filter by
 * a user id passed from the UI, and inserts rely on user_id defaulting to
 * auth.uid() in the database. Another user's entry simply looks "not found".
 */

const SUMMARY_COLUMNS = 'id, title, entry_date, mood, is_favorite, created_at';

/** Newest first. Loads `limit` entries and reports whether there are more. */
export async function listEntries({
  limit,
  favoritesOnly = false,
}: {
  limit: number;
  favoritesOnly?: boolean;
}): Promise<JournalPage> {
  let query = supabase
    .from('journal_entries')
    .select(SUMMARY_COLUMNS)
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false })
    // Ask for one extra row to know whether another page exists.
    .range(0, limit);

  if (favoritesOnly) query = query.eq('is_favorite', true);

  const { data, error } = await query;
  if (error) throw toJournalError(error, 'Your entries could not be loaded.');

  return { entries: data.slice(0, limit), hasMore: data.length > limit };
}

export async function getEntry(id: string): Promise<JournalEntryWithPhotos | null> {
  const { data, error } = await supabase
    .from('journal_entries')
    .select('*, journal_media(id, storage_path, created_at)')
    .eq('id', id)
    .order('created_at', { referencedTable: 'journal_media', ascending: true })
    .maybeSingle();

  // An invalid id (not a UUID) is just "not found" to the user.
  if (error?.code === '22P02') return null;
  if (error) throw toJournalError(error, 'This entry could not be loaded.');
  if (!data) return null;

  const { journal_media: media, ...entry } = data;
  return { ...entry, photos: await signPhotos(media) };
}

function checkedInput(input: JournalEntryInput) {
  const { value, errors } = validateEntryInput(input);
  const firstError = Object.values(errors).find(Boolean);
  if (firstError) throw new AppError(firstError, 'invalid');
  return {
    title: value.title,
    content: value.content,
    entry_date: value.entryDate,
    mood: value.mood,
  };
}

export async function createEntry(input: JournalEntryInput): Promise<JournalEntry> {
  const { data, error } = await supabase
    .from('journal_entries')
    .insert(checkedInput(input))
    .select()
    .single();
  if (error) throw toJournalError(error, 'Your entry could not be saved.');
  return data;
}

export async function updateEntry(id: string, input: JournalEntryInput): Promise<JournalEntry> {
  const { data, error } = await supabase
    .from('journal_entries')
    .update(checkedInput(input))
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw toJournalError(error, 'Your changes could not be saved.');
  if (!data) throw new AppError('This entry no longer exists.', 'not_found');
  return data;
}

export async function setFavorite(id: string, isFavorite: boolean): Promise<void> {
  const { error } = await supabase
    .from('journal_entries')
    .update({ is_favorite: isFavorite })
    .eq('id', id);
  if (error) throw toJournalError(error, 'Could not update favourites.');
}

/**
 * Safe delete: remove the entry's photo files from storage first, then the
 * entry (its journal_media rows cascade). If the files can't be removed the
 * entry is kept, so a retry never leaves orphaned private photos behind.
 */
export async function deleteEntry(id: string): Promise<void> {
  const { data: media, error: mediaError } = await supabase
    .from('journal_media')
    .select('id, storage_path')
    .eq('entry_id', id);
  if (mediaError) throw toJournalError(mediaError, 'This entry could not be deleted.');

  await deletePhotos(media.map((item) => ({ id: item.id, storagePath: item.storage_path })));

  const { error } = await supabase.from('journal_entries').delete().eq('id', id);
  if (error) throw toJournalError(error, 'This entry could not be deleted.');
}

function asCount(value: Json | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

export async function getStats(): Promise<JournalStats> {
  const { data, error } = await supabase.rpc('get_journal_stats');
  if (error) throw toJournalError(error, 'Your journal statistics could not be loaded.');

  const stats = data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  const rawMoods = stats.mood_counts;
  const moodCounts: JournalStats['moodCounts'] = {};
  if (rawMoods && typeof rawMoods === 'object' && !Array.isArray(rawMoods)) {
    for (const [mood, count] of Object.entries(rawMoods)) {
      if (isMood(mood)) moodCounts[mood] = asCount(count);
    }
  }

  return {
    totalEntries: asCount(stats.total_entries),
    favoriteEntries: asCount(stats.favorite_entries),
    moodCounts,
  };
}
