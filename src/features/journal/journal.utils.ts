import { CONTENT_MAX_LENGTH, TITLE_MAX_LENGTH } from './journal.constants';
import type { JournalEntryInput } from './journal.types';

const pad = (value: number) => String(value).padStart(2, '0');

/** Today's date in the user's own time zone, as YYYY-MM-DD. */
export function todayISODate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Parses YYYY-MM-DD as a local calendar date (not UTC midnight). */
export function parseISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  const valid =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return valid ? date : null;
}

export function formatEntryDate(value: string, style: 'long' | 'short' = 'long'): string {
  const date = parseISODate(value);
  if (!date) return value;
  return date.toLocaleDateString(undefined, {
    weekday: style === 'long' ? 'long' : undefined,
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
  });
}

export function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export type EntryErrors = Partial<Record<keyof JournalEntryInput, string>>;

/** Trims the input and returns it with any validation errors. Used by the form and the service. */
export function validateEntryInput(input: JournalEntryInput): {
  value: JournalEntryInput;
  errors: EntryErrors;
} {
  const value: JournalEntryInput = {
    title: input.title.trim(),
    content: input.content.trim(),
    entryDate: input.entryDate.trim(),
    mood: input.mood,
  };
  const errors: EntryErrors = {};

  if (!value.title) errors.title = 'Please give this entry a title.';
  else if (value.title.length > TITLE_MAX_LENGTH)
    errors.title = `Titles can be up to ${TITLE_MAX_LENGTH} characters.`;

  if (!value.content) errors.content = 'Please write something for this entry.';
  else if (value.content.length > CONTENT_MAX_LENGTH)
    errors.content = `Entries can be up to ${CONTENT_MAX_LENGTH.toLocaleString()} characters.`;

  const date = parseISODate(value.entryDate);
  if (!date) errors.entryDate = 'Use the format YYYY-MM-DD, e.g. 2026-10-14.';
  else if (value.entryDate > todayISODate()) errors.entryDate = 'The date cannot be in the future.';

  return { value, errors };
}
