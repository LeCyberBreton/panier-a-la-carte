import { useEffect } from "react";

/**
 * Tells the browser which language the page is in, and gives it its title.
 * Screen readers choose their pronunciation from the language attribute.
 * @param {string} language The language code shown.
 * @param {string} title The title of the page.
 */
export function useDocumentLanguage(language, title) {
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = title;
  }, [language, title]);
}
