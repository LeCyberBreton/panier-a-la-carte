import { entryName } from "./resolve.js";
import { normalizeText, searchWords } from "./normalize.js";

// Lower is better: the name as typed, its start, then any word, then synonyms.
const RANK = { exact: 0, start: 1, name: 2, synonym: 3 };

function namesOf(entry, language) {
  const other = language === "fr" ? "en" : "fr";
  const own = entryName(entry, language);
  return entry.names ? [own, entry.names[other]] : [own];
}

const startsWith = (words, query) =>
  query.every((word, index) => words[index]?.startsWith(word));

const matches = (words, query) =>
  query.every((q) => words.some((word) => word.startsWith(q)));

function rankOf(entry, query, language) {
  const names = namesOf(entry, language).map(searchWords);
  const synonyms = Object.values(entry.synonyms).flat().map(searchWords);
  const typed = normalizeText(entryName(entry, language));
  if (typed === normalizeText(query.text)) {
    return RANK.exact;
  }
  if (names.some((words) => startsWith(words, query.words))) {
    return RANK.start;
  }
  if (names.some((words) => matches(words, query.words))) {
    return RANK.name;
  }
  return synonyms.some((words) => matches(words, query.words))
    ? RANK.synonym
    : null;
}

/**
 * Finds the ingredients that match what was typed, best first. Accents,
 * capitals and the plural do not matter, and both languages are searched, the
 * current one first (CAT-02).
 * @param {object[]} entries The ingredients, as `resolveIngredients` gives.
 * @param {string} text What the user typed; nothing keeps them all.
 * @param {"fr"|"en"} language The language of the interface.
 * @returns {object[]} The matching entries.
 */
export function searchIngredients(entries, text, language) {
  const query = { text, words: searchWords(text) };
  const compare = (a, b) =>
    entryName(a.entry, language).localeCompare(
      entryName(b.entry, language),
      language,
    );
  return entries
    .map((entry) => ({
      entry,
      rank: query.words.length === 0 ? 0 : rankOf(entry, query, language),
    }))
    .filter(({ rank }) => rank !== null)
    .sort((a, b) => a.rank - b.rank || compare(a, b))
    .map(({ entry }) => entry);
}
