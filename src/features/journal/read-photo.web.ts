import type { PickedPhoto } from './journal.types';

/** Web: use the picked File directly, or fetch the blob: URL as a fallback. */
export async function readPhotoBytes(photo: PickedPhoto): Promise<ArrayBuffer> {
  const blob = photo.file ?? (await (await fetch(photo.uri)).blob());
  return blob.arrayBuffer();
}
