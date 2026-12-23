import { searchWords } from "../ingredients/normalize.js";
import { foodOf } from "./foods.js";

// Capitals, accents and plurals do not matter.
const phrase = (text) => searchWords(text).join(" ");

const named = (entry) =>
  entry.names ? Object.values(entry.names) : [entry.name];
const synonymsOf = (entry) => Object.values(entry.synonyms).flat();

// The names of the ingredients first, so that a synonym never wins over one.
function namesOf(entries) {
  const each = (textsOf) =>
    entries.flatMap((entry) =>
      textsOf(entry).map((text) => ({ words: phrase(text), entry })),
    );
  return [...each(named), ...each(synonymsOf)];
}

// The ingredients of exactly this name, else of this synonym.
function sameName(entries, wanted) {
  for (const textsOf of [named, synonymsOf]) {
    const found = entries.filter((entry) =>
      textsOf(entry).some((text) => phrase(text) === wanted),
    );
    if (found.length > 0) {
      return found;
    }
  }
  return [];
}

/**
 * The ingredient that an article stands for, so that what is known of it shows
 * on the list (JRN-36). Only a whole name or synonym counts, and only when one
 * ingredient has it: a wrong link would say something untrue.
 * @param {object[]} entries The ingredients, as `resolveIngredients` gives.
 * @param {string} label The label, as the user typed it.
 * @returns {string|null} The identifier of the ingredient, or null.
 */
export function ingredientOf(entries, label) {
  const found = sameName(entries, phrase(label));
  return found.length === 1 ? found[0].id : null;
}

/**
 * The aisle where an article is usually sold (CRS-22): that of the ingredient
 * of this name, else that of an everyday item (SIM-01), else that of the
 * ingredient whose name starts the label, as in "poivron rouge".
 * @param {object[]} entries The ingredients, as `resolveIngredients` gives.
 * @param {string} label The label, as the user typed it.
 * @returns {string|null} The aisle, or null for an unknown article.
 */
export function usualAisle(entries, label) {
  const wanted = phrase(label);
  const [exact] = sameName(entries, wanted);
  if (exact) {
    return exact.aisle;
  }
  const everyday = foodOf(label);
  if (everyday) {
    return everyday.aisle;
  }
  const starts = namesOf(entries)
    .filter(({ words }) => wanted.startsWith(`${words} `))
    .sort((a, b) => b.words.length - a.words.length);
  return starts[0]?.entry.aisle ?? null;
}
