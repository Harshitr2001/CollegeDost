import { useCallback, useEffect, useState } from 'react';

const LOADING = { status: 'loading', data: null, error: null };

/**
 * Loads data for a component, and again when the argument or "refreshKey" changes. Results of an
 * earlier request are ignored. Use setData to apply a change without loading everything again.
 */
export const useRequest = (request, argument, refreshKey) => {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const update = next => isCurrent && setState(next);
    request(argument).then(
      data => update({ status: 'ready', data, error: null }),
      error => update({ status: 'failed', data: null, error: error.message })
    );
    return () => {
      isCurrent = false;
    };
  }, [request, argument, refreshKey, attempt]);

  const setData = useCallback(
    change => setState(current => ({ ...current, data: change(current.data) })),
    []
  );
  const retry = () => {
    setState(LOADING);
    setAttempt(count => count + 1);
  };

  return { ...state, setData, retry };
};
