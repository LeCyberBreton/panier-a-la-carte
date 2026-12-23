import { useCallback, useEffect, useState } from "react";

import { themeOf } from "../domain/appearance/theme.js";
import { applyTheme } from "./applyTheme.js";

/**
 * The theme of the screens, read before the first drawing and again after a
 * restore, applied at once when it changes (THM-01, THM-02).
 * @param {object|null} settings The settings repository, if storage works.
 * @param {number} dataVersion How many restores were made.
 * @param {string|null} [saved] The theme read at start.
 * @returns {{theme: string, choose: (theme: string) => Promise<void>,
 *   failed: boolean}} The theme, a way to change it, and whether saving failed.
 */
export function useTheme(settings, dataVersion, saved) {
  const [theme, setTheme] = useState(() => themeOf(saved));
  const [failed, setFailed] = useState(false);

  useEffect(() => applyTheme(theme), [theme]);

  useEffect(() => {
    let current = true;
    settings?.getTheme?.().then(
      (found) => current && setTheme(found),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [settings, dataVersion]);

  const choose = useCallback(
    async (chosen) => {
      setTheme(chosen);
      try {
        await settings?.setTheme?.(chosen);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    },
    [settings],
  );

  return { theme, choose, failed };
}
