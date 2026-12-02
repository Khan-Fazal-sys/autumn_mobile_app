import * as ImagePicker from 'expo-image-picker';

import { AppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
  SIGNED_URL_TTL_SECONDS,
} from './journal.constants';
import { toJournalError } from './journal.errors';
import type { JournalPhoto, PickedPhoto } from './journal.types';
import { readPhotoBytes } from './read-photo';

const BUCKET = 'journal-media';

const EXTENSION_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
};

function inferMimeType(asset: ImagePicker.ImagePickerAsset): string | null {
  if (asset.mimeType) return asset.mimeType.toLowerCase();
  const name = asset.fileName ?? asset.uri;
  const extension = /\.([a-z0-9]+)(?:\?|$)/i.exec(name)?.[1]?.toLowerCase();
  return extension ? (EXTENSION_TYPES[extension] ?? null) : null;
}

const describeLimit = () => `${Math.round(MAX_PHOTO_BYTES / (1024 * 1024))} MB`;

/**
 * Opens the system photo library (no permission prompt is needed for this)
 * and returns the valid images, plus a message for any that were rejected.
 */
export async function pickPhotos(
  remaining: number,
): Promise<{ photos: PickedPhoto[]; rejected: string | null }> {
  if (remaining <= 0) return { photos: [], rejected: null };

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: remaining > 1,
    selectionLimit: remaining,
    quality: 0.8,
  });
  if (result.canceled) return { photos: [], rejected: null };

  const photos: PickedPhoto[] = [];
  let tooLarge = 0;
  let wrongType = 0;

  for (const asset of result.assets.slice(0, remaining)) {
    const mimeType = inferMimeType(asset);
    if (!mimeType || !(mimeType in ALLOWED_PHOTO_TYPES)) {
      wrongType += 1;
      continue;
    }
    if (asset.fileSize && asset.fileSize > MAX_PHOTO_BYTES) {
      tooLarge += 1;
      continue;
    }
    photos.push({
      key: `${asset.assetId ?? asset.uri}-${photos.length}`,
      uri: asset.uri,
      mimeType,
      fileSize: asset.fileSize ?? null,
      file: asset.file,
    });
  }

  const problems = [
    tooLarge && `${tooLarge} photo${tooLarge > 1 ? 's were' : ' was'} larger than ${describeLimit()}`,
    wrongType && `${wrongType} file${wrongType > 1 ? 's were' : ' was'} not a JPEG, PNG, WebP or HEIC image`,
  ].filter(Boolean);

  return {
    photos,
    rejected: problems.length ? `Skipped: ${problems.join(', and ')}.` : null,
  };
}

function uniqueFileName(mimeType: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${random}.${ALLOWED_PHOTO_TYPES[mimeType]}`;
}

async function currentUserId(): Promise<string> {
  // The storage policies check auth.uid() against the folder, so this only
  // picks the right folder — it is not what grants access.
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) throw new AppError('Your session has expired. Please sign in again.', 'session_expired');
  return userId;
}

/** Uploads one photo to {user_id}/{entry_id}/{file} and records it in journal_media. */
async function uploadPhoto(userId: string, entryId: string, photo: PickedPhoto): Promise<void> {
  const bytes = await readPhotoBytes(photo);
  if (bytes.byteLength > MAX_PHOTO_BYTES) {
    throw new AppError(`Photos can be up to ${describeLimit()}.`, 'too_large');
  }

  const path = `${userId}/${entryId}/${uniqueFileName(photo.mimeType)}`;
  const upload = () =>
    supabase.storage.from(BUCKET).upload(path, bytes, { contentType: photo.mimeType, upsert: false });

  // One automatic retry for transient network failures.
  let { error: uploadError } = await upload();
  if (uploadError && /fetch|network/i.test(uploadError.message)) {
    ({ error: uploadError } = await upload());
  }
  if (uploadError) throw toJournalError(uploadError, 'A photo could not be uploaded.');

  const { error: insertError } = await supabase
    .from('journal_media')
    .insert({ entry_id: entryId, storage_path: path });

  if (insertError) {
    // Don't leave an orphaned file behind if the database refused the record.
    await supabase.storage.from(BUCKET).remove([path]);
    throw toJournalError(insertError, 'A photo could not be saved.');
  }
}

/** Uploads photos one by one. Returns how many failed and the first error message. */
export async function uploadPhotos(
  entryId: string,
  photos: PickedPhoto[],
): Promise<{ failed: number; error: string | null }> {
  if (photos.length === 0) return { failed: 0, error: null };

  const userId = await currentUserId();
  let failed = 0;
  let error: string | null = null;

  for (const photo of photos) {
    try {
      await uploadPhoto(userId, entryId, photo);
    } catch (caught) {
      failed += 1;
      error ??= caught instanceof AppError ? caught.message : 'A photo could not be uploaded.';
    }
  }
  return { failed, error };
}

/** Creates short-lived signed URLs; the bucket is private, so there are no public URLs. */
export async function signPhotos(
  media: { id: string; storage_path: string }[],
): Promise<JournalPhoto[]> {
  if (media.length === 0) return [];

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(media.map((item) => item.storage_path), SIGNED_URL_TTL_SECONDS);

  const urls = new Map<string, string>();
  if (!error) {
    for (const item of data) {
      if (item.path && item.signedUrl && !item.error) urls.set(item.path, item.signedUrl);
    }
  }

  return media.map((item) => ({
    id: item.id,
    storagePath: item.storage_path,
    url: urls.get(item.storage_path) ?? null,
  }));
}

/**
 * Deletes photos: the stored files first, then their records. If removing the
 * files fails nothing is deleted, so the user can retry without orphaning files.
 */
export async function deletePhotos(photos: Pick<JournalPhoto, 'id' | 'storagePath'>[]): Promise<void> {
  if (photos.length === 0) return;

  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove(photos.map((photo) => photo.storagePath));
  if (storageError) throw toJournalError(storageError, 'Photos could not be deleted.');

  const { error } = await supabase
    .from('journal_media')
    .delete()
    .in(
      'id',
      photos.map((photo) => photo.id),
    );
  if (error) throw toJournalError(error, 'Photos could not be deleted.');
}
