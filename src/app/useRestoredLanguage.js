import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { isSupportedLanguage } from "../i18n/languages.js";

/**
 * Brings the language shown in line with the saved one after a restore or an
 * undo. When no language is saved any more, the one shown is saved again.
 * @param {{getLanguage: () => Promise<string|null>,
 *   setLanguage: (code: string) => Promise<void>}|null} settings The settings
 *   repository, or null when the storage cannot be used.
 * @returns {() => Promise<void>} The function to call after the data changed.
 */
export function useRestoredLanguage(settings) {
  const { i18n } = useTranslation();
  const shown = i18n.resolvedLanguage;

  return useCallback(async () => {
    const saved = await settings.getLanguage();
    if (!isSupportedLanguage(saved)) {
      await settings.setLanguage(shown);
    } else if (saved !== shown) {
      await i18n.changeLanguage(saved);
    }
  }, [settings, i18n, shown]);
}
