import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AuthButton from '@/components/AuthButton';
import AuthInput from '@/components/AuthInput';
import FormMessage from '@/components/FormMessage';
import { AutumnColors, AutumnRadius, AutumnShadows } from '@/constants/autumn';

import { CONTENT_MAX_LENGTH, TITLE_MAX_LENGTH } from '../journal.constants';
import type { JournalEntryInput, JournalPhoto, PickedPhoto } from '../journal.types';
import { todayISODate, validateEntryInput, type EntryErrors } from '../journal.utils';
import MoodPicker from './MoodPicker';
import PhotoPicker from './PhotoPicker';

export interface EntryFormSubmit {
  input: JournalEntryInput;
  addedPhotos: PickedPhoto[];
  removedPhotos: JournalPhoto[];
}

interface EntryFormProps {
  initial?: JournalEntryInput;
  existingPhotos?: JournalPhoto[];
  submitLabel: string;
  pending: boolean;
  error: string | null;
  onSubmit: (values: EntryFormSubmit) => void;
  onCancel: () => void;
}

/** Create / edit form for a journal entry. Validation mirrors the database constraints. */
export default function EntryForm({
  initial,
  existingPhotos = [],
  submitLabel,
  pending,
  error,
  onSubmit,
  onCancel,
}: EntryFormProps) {
  const [values, setValues] = useState<JournalEntryInput>(
    () => initial ?? { title: '', content: '', entryDate: todayISODate(), mood: null },
  );
  const [errors, setErrors] = useState<EntryErrors>({});
  const [addedPhotos, setAddedPhotos] = useState<PickedPhoto[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);

  const keptPhotos = existingPhotos.filter((photo) => !removedIds.includes(photo.id));

  const update = <K extends keyof JournalEntryInput>(field: K, value: JournalEntryInput[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = () => {
    const { value, errors: nextErrors } = validateEntryInput(values);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    onSubmit({
      input: value,
      addedPhotos,
      removedPhotos: existingPhotos.filter((photo) => removedIds.includes(photo.id)),
    });
  };

  const isToday = values.entryDate === todayISODate();

  return (
    <View style={styles.card}>
      <FormMessage message={error} />

      <AuthInput
        label="Title"
        value={values.title}
        onChangeText={(text) => update('title', text)}
        error={errors.title}
        placeholder="A quiet walk through the park"
        maxLength={TITLE_MAX_LENGTH}
        autoCapitalize="sentences"
        returnKeyType="next"
      />

      <View>
        <AuthInput
          label="Date"
          value={values.entryDate}
          onChangeText={(text) => update('entryDate', text)}
          error={errors.entryDate}
          placeholder="YYYY-MM-DD"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="numbers-and-punctuation"
          maxLength={10}
        />
        {!isToday ? (
          <Pressable
            onPress={() => update('entryDate', todayISODate())}
            accessibilityRole="button"
            accessibilityLabel="Set date to today"
            hitSlop={6}
            style={styles.todayChip}>
            <Text style={styles.todayText}>Today</Text>
          </Pressable>
        ) : null}
      </View>

      <MoodPicker value={values.mood} onChange={(mood) => update('mood', mood)} />

      <AuthInput
        label="Your entry"
        value={values.content}
        onChangeText={(text) => update('content', text)}
        error={errors.content}
        hint={`${values.content.length.toLocaleString()} / ${CONTENT_MAX_LENGTH.toLocaleString()}`}
        placeholder="What made today feel like autumn?"
        multiline
        maxLength={CONTENT_MAX_LENGTH}
        autoCapitalize="sentences"
        scrollEnabled={false}
      />

      <PhotoPicker
        existing={keptPhotos}
        added={addedPhotos}
        onAdd={(photos) => setAddedPhotos((current) => [...current, ...photos])}
        onRemoveExisting={(id) => setRemovedIds((current) => [...current, id])}
        onRemoveAdded={(key) =>
          setAddedPhotos((current) => current.filter((photo) => photo.key !== key))
        }
      />

      <View style={styles.actions}>
        <AuthButton
          label="Cancel"
          variant="secondary"
          onPress={onCancel}
          disabled={pending}
          style={styles.action}
        />
        <AuthButton label={submitLabel} onPress={handleSubmit} loading={pending} style={styles.action} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: AutumnRadius.card,
    backgroundColor: AutumnColors.card,
    boxShadow: AutumnShadows.soft,
  },
  todayChip: {
    position: 'absolute',
    top: 34,
    right: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FFF3E6',
  },
  todayText: {
    fontSize: 13,
    fontWeight: '600',
    color: AutumnColors.primary,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  action: {
    flexGrow: 1,
    flexBasis: 140,
  },
});
