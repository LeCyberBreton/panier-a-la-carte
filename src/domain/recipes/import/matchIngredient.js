import { searchWords } from "../../ingredients/normalize.js";

// Words that say nothing of the food itself.
const LINKS = new Set(["de", "du", "des", "la", "le", "les", "of", "the"]);

const meaningful = (text) =>
  searchWords(text).filter((word) => word.length > 1 && !LINKS.has(word));

function namesOf(entry) {
  const names = entry.names ? Object.values(entry.names) : [entry.name];
  return [...names, ...Object.values(entry.synonyms).flat()];
}

// How many words of one of the names of an entry the line holds, all of them.
function fit(entry, words) {
  let best = 0;
  for (const name of namesOf(entry)) {
    const wanted = meaningful(name);
    if (wanted.length > best && wanted.every((word) => words.has(word))) {
      best = wanted.length;
    }
  }
  return best;
}

/**
 * Finds the ingredient a pasted name stands for: the one with the longest of
 * its names (or synonyms) whose words are all in the line, so that "huile
 * d'olive vierge" is olive oil (REC-12). Accents, capitals and plurals do not
 * matter.
 * @param {object[]} entries The ingredients, as `resolveIngredients` gives.
 * @param {string} name The words of a line, after its quantity and unit.
 * @returns {object|null} The ingredient, or null when none fits.
 */
export function matchIngredient(entries, name) {
  const words = new Set(meaningful(name));
  let found = null;
  let most = 0;
  for (const entry of entries) {
    const length = fit(entry, words);
    if (length > most) {
      found = entry;
      most = length;
    }
  }
  return found;
}
