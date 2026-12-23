const pairOf = (from, to) => `${from}>${to}`;

function fromCatalogue(row) {
  return {
    id: `catalogue:${pairOf(row.from, row.to)}`,
    origin: "catalogue",
    customId: null,
    from: row.from,
    to: row.to,
    ratio: row.ratio,
    role: row.role,
    note: row.note,
  };
}

function fromRecord(record) {
  return {
    id: record.id,
    origin: "own",
    customId: record.id,
    from: record.fromId,
    to: record.toId,
    ratio: record.ratio,
    role: record.role,
    note: record.note ? { fr: record.note, en: record.note } : null,
  };
}

/**
 * Puts the substitutions of the catalogue and the user's own together (SUB-01,
 * SUB-04). A pair the user gave again replaces the catalogue's: the user's
 * word comes first, and the catalogue is never changed (CAT-07).
 * @param {{substitutions: object[]}} catalogue The embedded catalogue.
 * @param {object[]} records The personal substitutions that are not deleted.
 * @returns {object[]} One entry per pair: `from` and `to` are ingredient
 *   identifiers, `ratio` is the grams of replacement for one gram replaced.
 */
export function resolveSubstitutions(catalogue, records) {
  const own = records.map(fromRecord);
  const mine = new Set(own.map(({ from, to }) => pairOf(from, to)));
  const kept = catalogue.substitutions
    .filter(({ from, to }) => !mine.has(pairOf(from, to)))
    .map(fromCatalogue);
  return [...kept, ...own];
}

/**
 * The replacements of an ingredient.
 * @param {object[]} substitutions The resolved substitutions.
 * @param {string} id An ingredient identifier.
 * @returns {object[]} The substitutions that replace it.
 */
export const replacementsOf = (substitutions, id) =>
  substitutions.filter(({ from }) => from === id);

/**
 * The note of a substitution in a language.
 * @param {{note: {fr: string, en: string}|null}} substitution The substitution.
 * @param {"fr"|"en"} language The language of the interface.
 * @returns {string|null} The note, or null when there is none.
 */
export const noteOf = (substitution, language) =>
  substitution.note?.[language] ?? substitution.note?.en ?? null;
