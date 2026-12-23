import { useCallback, useEffect, useState } from "react";

import { DEFAULT_BACKDROP } from "../domain/appearance/backdrop.js";

/**
 * The strength of the backgrounds, read from the settings of the device and
 * read again after a restore (FND-05).
 * @param {object|null} settings The settings repository, if storage works.
 * @param {number} dataVersion How many restores were made.
 * @returns {{level: string, choose: (level: string) => Promise<void>,
 *   failed: boolean}} The level, a way to change it, and whether saving failed.
 */
export function useBackdrop(settings, dataVersion) {
  const [level, setLevel] = useState(DEFAULT_BACKDROP);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    settings?.getBackdrop?.().then(
      (saved) => current && setLevel(saved),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [settings, dataVersion]);

  const choose = useCallback(
    async (chosen) => {
      // Shown at once; kept for the next visit when storage works.
      setLevel(chosen);
      try {
        await settings?.setBackdrop?.(chosen);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    },
    [settings],
  );

  return { level, choose, failed };
}
