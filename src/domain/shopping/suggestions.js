import { entryName } from "../ingredients/resolve.js";
import { normalizeText } from "../ingredients/normalize.js";
import { searchIngredients } from "../ingredients/search.js";

// A single letter matches too much to help; more than a few names would push
// the form off a small screen.
const MIN_LETTERS = 2;
const MAX_NAMES = 5;

/**
 * The names of the catalogue offered while an article is typed (CRS-15), best
 * first. What is already typed in full is not offered again.
 * @param {object[]} entries The ingredients, as `resolveIngredients` gives.
 * @param {string} text What the user typed.
 * @param {"fr"|"en"} language The language of the interface.
 * @returns {string[]} A few names, or none.
 */
export function suggestedNames(entries, text, language) {
  const typed = normalizeText(text);
  if (typed.length < MIN_LETTERS) {
    return [];
  }
  const names = searchIngredients(entries, text, language)
    .map((entry) => entryName(entry, language))
    .filter((name) => normalizeText(name) !== typed);
  const starts = (name) => normalizeText(name).startsWith(typed);
  // The short names are the everyday foods: they come first among those that
  // start like what is typed, so that "poivron" is not left out after "poi".
  const first = names.filter(starts).sort((a, b) => a.length - b.length);
  const others = names.filter((name) => !starts(name));
  return [...first, ...others].slice(0, MAX_NAMES);
}
