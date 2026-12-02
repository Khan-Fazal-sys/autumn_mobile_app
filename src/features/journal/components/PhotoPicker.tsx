import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import FormMessage from '@/components/FormMessage';
import { AutumnColors } from '@/constants/autumn';
import { getErrorMessage } from '@/lib/errors';

import { MAX_PHOTOS_PER_ENTRY } from '../journal.constants';
import type { JournalPhoto, PickedPhoto } from '../journal.types';
import { pickPhotos } from '../media.service';

interface PhotoPickerProps {
  /** Photos already saved with the entry (minus any marked for removal). */
  existing: JournalPhoto[];
  /** Newly picked photos waiting to be uploaded on save. */
  added: PickedPhoto[];
  onAdd: (photos: PickedPhoto[]) => void;
  onRemoveExisting: (id: string) => void;
  onRemoveAdded: (key: string) => void;
}

const THUMB_SIZE = 96;

function Thumbnail({ uri, label, onRemove }: { uri: string | null; label: string; onRemove: () => void }) {
  return (
    <View style={styles.thumb}>
      {uri ? (
        <Image source={{ uri }} style={styles.image} contentFit="cover" accessibilityLabel={label} />
      ) : (
        <View style={[styles.image, styles.missing]}>
          <Text style={styles.missingText}>Unavailable</Text>
        </View>
      )}
      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={`Remove ${label.toLowerCase()}`}
        hitSlop={6}
        style={styles.remove}>
        <Text style={styles.removeText}>✕</Text>
      </Pressable>
    </View>
  );
}

export default function PhotoPicker({
  existing,
  added,
  onAdd,
  onRemoveExisting,
  onRemoveAdded,
}: PhotoPickerProps) {
  const [message, setMessage] = useState<string | null>(null);
  const remaining = MAX_PHOTOS_PER_ENTRY - existing.length - added.length;

  const handleAdd = async () => {
    setMessage(null);
    try {
      const { photos, rejected } = await pickPhotos(remaining);
      if (photos.length) onAdd(photos);
      setMessage(rejected);
    } catch (error) {
      setMessage(getErrorMessage(error, 'The photo library could not be opened.'));
    }
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        Photos{' '}
        <Text style={styles.optional}>
          ({existing.length + added.length} of {MAX_PHOTOS_PER_ENTRY}, up to 5 MB each)
        </Text>
      </Text>
      <FormMessage message={message} tone="info" />

      <View style={styles.row}>
        {existing.map((photo, i) => (
          <Thumbnail
            key={photo.id}
            uri={photo.url}
            label={`Photo ${i + 1}`}
            onRemove={() => onRemoveExisting(photo.id)}
          />
        ))}
        {added.map((photo, i) => (
          <Thumbnail
            key={photo.key}
            uri={photo.uri}
            label={`Photo ${existing.length + i + 1}`}
            onRemove={() => onRemoveAdded(photo.key)}
          />
        ))}
        {remaining > 0 ? (
          <Pressable
            onPress={handleAdd}
            accessibilityRole="button"
            accessibilityLabel="Add photos"
            style={({ pressed }) => [styles.thumb, styles.add, pressed && styles.pressed]}>
            <Text style={styles.addPlus}>+</Text>
            <Text style={styles.addText}>Add photo</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
    color: AutumnColors.text,
  },
  optional: {
    fontWeight: '400',
    color: AutumnColors.muted,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 14,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  missing: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2E8DE',
  },
  missingText: {
    fontSize: 11,
    color: AutumnColors.muted,
  },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(73, 53, 42, 0.75)',
  },
  removeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  add: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: AutumnColors.secondary,
    backgroundColor: '#FFFCF8',
  },
  pressed: {
    opacity: 0.7,
  },
  addPlus: {
    fontSize: 26,
    lineHeight: 28,
    color: AutumnColors.primary,
  },
  addText: {
    fontSize: 12,
    fontWeight: '600',
    color: AutumnColors.primary,
  },
});
