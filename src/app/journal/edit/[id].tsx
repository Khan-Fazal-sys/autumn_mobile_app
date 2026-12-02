import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import FormMessage from '@/components/FormMessage';
import EntryForm, { type EntryFormSubmit } from '@/features/journal/components/EntryForm';
import JournalScreen, { goBack } from '@/features/journal/components/JournalScreen';
import StateView from '@/features/journal/components/StateView';
import { useJournalEntry } from '@/features/journal/journal.hooks';
import { updateEntry } from '@/features/journal/journal.service';
import type { JournalEntryInput } from '@/features/journal/journal.types';
import { deletePhotos, uploadPhotos } from '@/features/journal/media.service';
import { useAsyncAction } from '@/hooks/use-async-action';

const photoFailureMessage = (count: number) =>
  `Your entry was saved, but ${count} photo${count > 1 ? 's' : ''} could not be uploaded. Add ${count > 1 ? 'them' : 'it'} again and save to retry.`;

export default function EditEntryScreen() {
  const { id, photoError } = useLocalSearchParams<{ id: string; photoError?: string }>();
  const { data: entry, error, loading, reload } = useJournalEntry(id);
  const save = useAsyncAction();
  const [notice, setNotice] = useState<string | null>(() => {
    const count = Number(photoError);
    return count > 0 ? photoFailureMessage(count) : null;
  });
  // After a partial photo failure the form is remounted with the saved values,
  // so pending photos that did upload are not uploaded twice.
  const [formVersion, setFormVersion] = useState(0);
  const [savedInput, setSavedInput] = useState<JournalEntryInput | null>(null);

  if (loading) {
    return (
      <JournalScreen title="Edit Entry" backTo={`/journal/${id}`}>
        <StateView kind="loading" />
      </JournalScreen>
    );
  }
  if (error && !entry) {
    return (
      <JournalScreen title="Edit Entry" backTo={`/journal/${id}`}>
        <StateView kind="error" message={error} onRetry={reload} />
      </JournalScreen>
    );
  }
  if (!entry) {
    return (
      <JournalScreen title="Edit Entry" backTo="/journal">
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

  const handleSubmit = ({ input, addedPhotos, removedPhotos }: EntryFormSubmit) => {
    setNotice(null);
    void save.run(async () => {
      await updateEntry(entry.id, input);
      // Remove first so newly added photos fit within the 3-photo limit.
      await deletePhotos(removedPhotos);
      const { failed } = await uploadPhotos(entry.id, addedPhotos);

      if (failed > 0) {
        setSavedInput(input);
        setFormVersion((value) => value + 1);
        setNotice(photoFailureMessage(failed));
        reload();
        return;
      }
      goBack(`/journal/${entry.id}`);
    });
  };

  return (
    <JournalScreen title="Edit Entry" backTo={`/journal/${entry.id}`}>
      <FormMessage message={notice} tone="info" />
      <EntryForm
        key={formVersion}
        initial={
          savedInput ?? {
            title: entry.title,
            content: entry.content,
            entryDate: entry.entry_date,
            mood: entry.mood,
          }
        }
        existingPhotos={entry.photos}
        submitLabel="Save Changes"
        pending={save.pending}
        error={save.error}
        onSubmit={handleSubmit}
        onCancel={() => goBack(`/journal/${entry.id}`)}
      />
    </JournalScreen>
  );
}
