import * as SecureStore from 'expo-secure-store';

/**
 * Supabase session storage for Android and iOS, backed by the Keychain /
 * Keystore through expo-secure-store. Values can be larger than SecureStore's
 * recommended ~2 KB per item, so they are split into chunks. Only the auth
 * session lives here — journal content is never stored on the device.
 */
const CHUNK_SIZE = 1800;

const countKey = (key: string) => `${key}.count`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

async function readCount(key: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(countKey(key));
  const count = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(count) ? count : 0;
}

async function removeChunks(key: string, from: number, to: number) {
  for (let index = from; index < to; index += 1) {
    await SecureStore.deleteItemAsync(chunkKey(key, index));
  }
}

export const authStorage = {
  async getItem(key: string): Promise<string | null> {
    const count = await readCount(key);
    if (count === 0) return null;

    const chunks: string[] = [];
    for (let index = 0; index < count; index += 1) {
      const chunk = await SecureStore.getItemAsync(chunkKey(key, index));
      // A missing chunk means a half-written value: treat it as signed out.
      if (chunk === null) return null;
      chunks.push(chunk);
    }
    return chunks.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    const previousCount = await readCount(key);
    const count = Math.max(1, Math.ceil(value.length / CHUNK_SIZE));

    for (let index = 0; index < count; index += 1) {
      await SecureStore.setItemAsync(
        chunkKey(key, index),
        value.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE),
      );
    }
    await SecureStore.setItemAsync(countKey(key), String(count));
    await removeChunks(key, count, previousCount);
  },

  async removeItem(key: string): Promise<void> {
    const count = await readCount(key);
    await removeChunks(key, 0, count);
    await SecureStore.deleteItemAsync(countKey(key));
  },
};
