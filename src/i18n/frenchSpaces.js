const NO_BREAK = "\u00a0";

/**
 * The French texts with the spaces that must not break: before ":", ";", "?",
 * "!", "»", "%" and "€", and after "«". Written with plain spaces in the
 * translations, so that they stay easy to read and to search, a line would
 * otherwise start with "?" on a narrow screen or with enlarged text.
 * @param {string|object} texts A text, or texts nested in objects and lists.
 * @returns {string|object} The same, with spaces that do not break.
 */
export function frenchSpaces(texts) {
  if (typeof texts === "string") {
    return texts
      .replace(/ (?=[:;?!»%€])/g, NO_BREAK)
      .replace(/(?<=«) /g, NO_BREAK);
  }
  if (Array.isArray(texts)) {
    return texts.map(frenchSpaces);
  }
  return Object.fromEntries(
    Object.entries(texts).map(([key, value]) => [key, frenchSpaces(value)]),
  );
}
