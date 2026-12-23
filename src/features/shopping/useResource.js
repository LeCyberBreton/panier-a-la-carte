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
 * is gone is dropped: there is nothing left to show it in. So is the result of
 * a read older than the last one, which would bring back past data.
 * @param {() => Promise<unknown>} load Reads the data. Must be stable.
 * @returns {{value: unknown, loaded: boolean, error: "load"|"save"|null,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>}} The data, and
 *   a way to change it that tells whether the change was kept.
 */
export function useResource(load) {
  const [state, setState] = useState({ value: null, loaded: false });
  const [error, setError] = useState(null);
  const mountedRef = useMountedRef();
  const loadRef = useRef(load);
  const lastReadRef = useRef(0);

  // Always what the screen shows now, even after a change begun before.
  const reload = useCallback(() => {
    lastReadRef.current += 1;
    const read = lastReadRef.current;
    const wanted = () => mountedRef.current && read === lastReadRef.current;
    return loadRef.current().then(
      (value) => wanted() && setState({ value, loaded: true }),
      () => wanted() && setError("load"),
    );
  }, [mountedRef]);

  useEffect(() => {
    loadRef.current = load;
    reload();
  }, [load, reload]);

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
