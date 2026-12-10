"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface State<T> {
  key: string;
  data: T | null;
  error: string | null;
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ key: "", data: null, error: null });
  const [tick, setTick] = useState(0);
  const runKey = `${JSON.stringify(deps)}|${tick}`;

  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });

  useEffect(() => {
    let cancelled = false;
    fnRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ key: runKey, data, error: null });
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ key: runKey, data: null, error: e.message });
      });
    return () => {
      cancelled = true;
    };
  }, [runKey]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setError = useCallback((error: string | null) => setState((s) => ({ ...s, error })), []);

  return { data: state.data, error: state.error, loading: state.key !== runKey, reload, setError };
}
