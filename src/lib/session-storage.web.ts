/**
 * Supabase session storage for the web. Uses the browser's localStorage, and
 * does nothing during server rendering (there is no window or user session on
 * the server), so the server and the first client render stay identical.
 */
const hasWindow = () => typeof window !== 'undefined' && !!window.localStorage;

export const authStorage = {
  getItem(key: string): string | null {
    return hasWindow() ? window.localStorage.getItem(key) : null;
  },
  setItem(key: string, value: string): void {
    if (hasWindow()) window.localStorage.setItem(key, value);
  },
  removeItem(key: string): void {
    if (hasWindow()) window.localStorage.removeItem(key);
  },
};
