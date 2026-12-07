import { useCallback, useRef, useState } from 'react';

import { errorMessages } from './api';

export interface Action {
  /** True while the action runs. */
  busy: boolean;
  /** The last run's errors as display strings; cleared when a run starts. */
  errors: string[];
  /**
   * Runs `work` unless a run is already in progress (a double click sends
   * one request). Resolves to true when it succeeded; never rejects.
   */
  run: (work: () => Promise<void>) => Promise<boolean>;
  clearErrors: () => void;
}

/** Runs one user action at a time (submit, favourite, delete...) and keeps its errors. */
export function useAction(): Action {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  // A ref as well as state: two clicks in one frame both see busy === false.
  const running = useRef(false);

  const run = useCallback(async (work: () => Promise<void>) => {
    if (running.current) {
      return false;
    }
    running.current = true;
    setBusy(true);
    setErrors([]);
    try {
      await work();
      return true;
    } catch (error) {
      setErrors(errorMessages(error));
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  const clearErrors = useCallback(() => setErrors([]), []);
  return { busy, errors, run, clearErrors };
}
