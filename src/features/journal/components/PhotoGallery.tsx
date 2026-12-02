import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { AutumnColors } from '@/constants/autumn';
import { useHydratedWidth } from '@/hooks/use-hydrated-width';

import type { JournalPhoto } from '../journal.types';

/** Entry photos, one per row on phones and two per row on wider screens. */
export default function PhotoGallery({ photos }: { photos: JournalPhoto[] }) {
  const width = useHydratedWidth();
  if (photos.length === 0) return null;

  const twoColumns = width >= 520 && photos.length > 1;

  return (
    <View style={styles.grid}>
      {photos.map((photo, index) => (
        <View key={photo.id} style={[styles.item, twoColumns && styles.half]}>
          {photo.url ? (
            <Image
              source={{ uri: photo.url }}
              style={styles.image}
              contentFit="cover"
              transition={200}
              accessibilityLabel={`Photo ${index + 1} of ${photos.length}`}
            />
          ) : (
            <View style={[styles.image, styles.missing]}>
              <Text style={styles.missingText}>This photo is unavailable.</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  item: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
  },
  half: {
    // Two columns with the 12px gap between them.
    width: '48.5%',
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: '#F2E8DE',
  },
  missing: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontSize: 13,
    color: AutumnColors.muted,
  },
});
