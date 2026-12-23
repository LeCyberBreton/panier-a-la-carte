import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/**
 * The sections left open, kept on the device and read again after a restore
 * (LIS-06). A section is shown at once as it was left; a refused saving does
 * not stop it from opening.
 * @param {object|null} settings The settings repository, if storage works.
 * @param {number} dataVersion How many restores were made.
 * @param {string[]} [saved] The sections read at start.
 * @returns {{isOpen: (id: string) => boolean,
 *   set: (id: string, open: boolean) => void}} The memory of the sections.
 */
export function useOpenFolds(settings, dataVersion, saved = []) {
  const [open, setOpen] = useState(() => new Set(saved));
  const latestRef = useRef(open);

  useEffect(() => {
    if (dataVersion === 0) {
      return undefined;
    }
    let current = true;
    settings?.getOpenFolds?.().then(
      (found) => {
        if (current) {
          latestRef.current = new Set(found);
          setOpen(latestRef.current);
        }
      },
      () => {},
    );
    return () => {
      current = false;
    };
  }, [settings, dataVersion]);

  const set = useCallback(
    (id, on) => {
      const next = new Set(latestRef.current);
      if (on) {
        next.add(id);
      } else {
        next.delete(id);
      }
      latestRef.current = next;
      setOpen(next);
      settings?.setOpenFolds?.([...next])?.catch?.(() => {});
    },
    [settings],
  );

  return useMemo(() => ({ isOpen: (id) => open.has(id), set }), [open, set]);
}
