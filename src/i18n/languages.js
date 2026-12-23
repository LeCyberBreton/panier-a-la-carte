export const LANGUAGES = [
  // Each language is named in itself, so these names are never translated.
  { code: "fr", name: "Français" },
  { code: "en", name: "English" },
];

const FALLBACK_LANGUAGE = "en";

/**
 * Tells whether a language code is one the application can display.
 * @param {unknown} code The code to check, from storage for example.
 * @returns {boolean} True for a supported language.
 */
export function isSupportedLanguage(code) {
  return LANGUAGES.some((language) => language.code === code);
}

/**
 * Picks the first supported language among the user's preferred ones.
 * @param {readonly string[]} preferred Language tags, most wanted first.
 * @returns {string} The code of a supported language.
 */
export function detectLanguage(preferred) {
  const supported = new Set(LANGUAGES.map((language) => language.code));
  const found = preferred
    .map((tag) => tag.split("-")[0].toLowerCase())
    .find((code) => supported.has(code));
  return found ?? FALLBACK_LANGUAGE;
}
