import { useSyncExternalStore } from 'react';
import { useWindowDimensions } from 'react-native';

const SERVER_FALLBACK_WIDTH = 400;

const subscribe = () => () => {};

/**
 * Window width that is safe for web server rendering. The server can't know
 * the screen size, so the server render and the hydration pass use a fixed
 * width, and React switches to the real width right after hydrating.
 * On native there is no server render, so the real width is used at once.
 */
export function useHydratedWidth() {
  const { width } = useWindowDimensions();
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return isClient ? width : SERVER_FALLBACK_WIDTH;
}
