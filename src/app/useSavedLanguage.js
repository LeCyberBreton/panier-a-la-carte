import { useEffect, useState } from "react";

/**
 * Keeps the chosen language on the device.
 * @param {{setLanguage: (code: string) => Promise<void>}|null} settings The
 *   settings repository, or null when the storage cannot be used.
 * @param {string} language The language currently shown.
 * @returns {boolean} True when the last attempt to save failed.
 */
export function useSavedLanguage(settings, language) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!settings) {
      return undefined;
    }
    let current = true;
    settings.setLanguage(language).then(
      () => current && setFailed(false),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [settings, language]);

  return failed;
}
