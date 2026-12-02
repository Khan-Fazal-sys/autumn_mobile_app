import { useEffect, useRef, useState } from 'react';

const DEMO_DELAY_MS = 900;

/**
 * Fakes a short network request for the demo forms: shows a loading state,
 * ignores repeat presses while busy, and clears its timer if the screen unmounts.
 */
export function useDemoSubmit() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const submit = (onDone: () => void) => {
    if (timer.current) return;

    setLoading(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setLoading(false);
      onDone();
    }, DEMO_DELAY_MS);
  };

  return { loading, submit };
}
