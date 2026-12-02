import { File } from 'expo-file-system';

import type { PickedPhoto } from './journal.types';

/** Android/iOS: read the picked image from its local file URI. */
export async function readPhotoBytes(photo: PickedPhoto): Promise<ArrayBuffer> {
  return new File(photo.uri).arrayBuffer();
}
