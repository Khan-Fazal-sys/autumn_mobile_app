import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { getErrorMessage } from '@/lib/errors';

export interface FocusData<T> {
  data: T | undefined;
  error: string | null;
  /** True until the first result (or error) arrives. */
  loading: boolean;
  reload: () => void;
}

/**
 * Loads data whenever the screen gains focus (so lists refresh after editing
 * elsewhere) and whenever `load` changes — pass a `useCallback`-wrapped loader.
 * Only the newest request may update state, and previous data stays visible
 * while refetching to avoid flicker.
 */
export function useFocusData<T>(load: () => Promise<T>): FocusData<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef(0);

  const fetchData = useCallback(() => {
    latestRequest.current += 1;
    const request = latestRequest.current;
    load().then(
      (result) => {
        if (request !== latestRequest.current) return;
        setData(result);
        setError(null);
      },
      (caught: unknown) => {
        if (request === latestRequest.current) setError(getErrorMessage(caught));
      },
    );
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
      // Leaving the screen invalidates any request still in flight.
      return () => {
        latestRequest.current += 1;
      };
    }, [fetchData]),
  );

  return {
    data,
    error,
    loading: data === undefined && error === null,
    reload: () => {
      setError(null);
      fetchData();
    },
  };
}
