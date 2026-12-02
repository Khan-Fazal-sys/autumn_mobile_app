import { useRef, useState } from 'react';

import { getErrorMessage } from '@/lib/errors';

/**
 * Runs an async action (a form submit, a delete…) with a pending flag and a
 * user-facing error message. Extra calls while one is running are ignored,
 * which prevents double submits and duplicate navigation.
 */
export function useAsyncAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const running = useRef(false);

  const run = async (action: () => Promise<void>): Promise<boolean> => {
    if (running.current) return false;
    running.current = true;
    setPending(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (caught) {
      setError(getErrorMessage(caught));
      return false;
    } finally {
      running.current = false;
      setPending(false);
    }
  };

  return { pending, error, setError, run };
}
