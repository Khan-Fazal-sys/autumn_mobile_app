import type { Mood } from './journal.types';

/** Limits mirror the database CHECK constraints and the storage bucket settings. */
export const TITLE_MAX_LENGTH = 200;
export const CONTENT_MAX_LENGTH = 20000;
export const MAX_PHOTOS_PER_ENTRY = 3;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PAGE_SIZE = 20;
/** Signed photo URLs expire after an hour; screens re-sign when refocused. */
export const SIGNED_URL_TTL_SECONDS = 60 * 60;

export const ALLOWED_PHOTO_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

export interface MoodOption {
  value: Mood;
  label: string;
  emoji: string;
  color: string;
  tint: string;
}

export const MOODS: MoodOption[] = [
  { value: 'happy', label: 'Happy', emoji: '😊', color: '#D9480F', tint: '#FCE6D9' },
  { value: 'calm', label: 'Calm', emoji: '😌', color: '#6E8B5B', tint: '#EAF1E3' },
  { value: 'grateful', label: 'Grateful', emoji: '🙏', color: '#C08A1E', tint: '#FBF0D2' },
  { value: 'thoughtful', label: 'Thoughtful', emoji: '🤔', color: '#8A6A4F', tint: '#F2E8DE' },
  { value: 'sad', label: 'Sad', emoji: '😢', color: '#5E7891', tint: '#E5EDF3' },
  { value: 'stressed', label: 'Stressed', emoji: '😣', color: '#A61E4D', tint: '#F8E1E8' },
];

export const MOOD_BY_VALUE = Object.fromEntries(MOODS.map((mood) => [mood.value, mood])) as Record<
  Mood,
  MoodOption
>;

export const isMood = (value: unknown): value is Mood =>
  typeof value === 'string' && value in MOOD_BY_VALUE;
