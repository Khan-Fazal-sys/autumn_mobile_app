import { router } from 'expo-router';

import { useAsyncAction } from '@/hooks/use-async-action';
import EntryForm, { type EntryFormSubmit } from '@/features/journal/components/EntryForm';
import JournalScreen, { goBack } from '@/features/journal/components/JournalScreen';
import { createEntry } from '@/features/journal/journal.service';
import { uploadPhotos } from '@/features/journal/media.service';

export default function NewEntryScreen() {
  const save = useAsyncAction();

  const handleSubmit = ({ input, addedPhotos }: EntryFormSubmit) => {
    void save.run(async () => {
      const entry = await createEntry(input);
      const { failed } = await uploadPhotos(entry.id, addedPhotos);

      if (failed > 0) {
        // The entry is saved; open it for editing so the user can retry the photos.
        router.replace({
          pathname: '/journal/edit/[id]',
          params: { id: entry.id, photoError: String(failed) },
        });
      } else {
        router.replace({ pathname: '/journal/[id]', params: { id: entry.id } });
      }
    });
  };

  return (
    <JournalScreen title="New Entry" backTo="/journal">
      <EntryForm
        submitLabel="Save Entry"
        pending={save.pending}
        error={save.error}
        onSubmit={handleSubmit}
        onCancel={() => goBack('/journal')}
      />
    </JournalScreen>
  );
}
