import { useCallback, useEffect, useRef, useState } from "react";

// Tells whether the component is still on screen.
function useMountedRef() {
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  return mountedRef;
}

/**
 * Reads from the database, and reads again after a change. A failed read or
 * change is reported, never ignored. A result that arrives after the screen
 * is gone is dropped: there is nothing left to show it in.
 * @param {() => Promise<unknown>} load Reads the data. Must be stable.
 * @returns {{value: unknown, loaded: boolean, error: "load"|"save"|null,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} The data, and
 *   a way to change it that tells whether the change was kept.
 */
export function useResource(load) {
  const [state, setState] = useState({ value: null, loaded: false });
  const [error, setError] = useState(null);
  const mountedRef = useMountedRef();

  const reload = useCallback(
    () =>
      load().then(
        (value) => mountedRef.current && setState({ value, loaded: true }),
        () => mountedRef.current && setError("load"),
      ),
    [load, mountedRef],
  );

  useEffect(() => {
    reload();
  }, [reload]);

  const run = useCallback(
    async (change) => {
      try {
        await change();
      } catch {
        if (mountedRef.current) setError("save");
        return false;
      }
      if (mountedRef.current) setError(null);
      await reload();
      return true;
    },
    [reload, mountedRef],
  );

  return { ...state, error, run };
}
