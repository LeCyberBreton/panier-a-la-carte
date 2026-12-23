import { readPhrase } from "./phrase.js";

/**
 * The article being typed at the end of a phrase, for which foods are offered
 * (CRS-15): "carot" in "2 kg de pommes, carot".
 * @param {string} text The phrase so far.
 * @param {"fr"|"en"} language The language of the interface.
 * @param {object[]} [entries] The ingredients, whose names are kept whole.
 * @returns {{before: string, typed: string}} The article, empty when the
 *   phrase ends with something else, and all that comes before it.
 */
export function typedEnd(text, language, entries) {
  const label = readPhrase(text, language, entries).at(-1)?.label ?? "";
  const typed = text.slice(text.length - label.length);
  const isEnd = label && typed.toLowerCase() === label.toLowerCase();
  return isEnd
    ? { before: text.slice(0, text.length - label.length), typed }
    : { before: text, typed: "" };
}
