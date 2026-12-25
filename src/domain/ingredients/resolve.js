import { ownCourse } from "./courses.js";
import { SUBGROUPS } from "./subgroups.js";

/** What an entry of a personal correction is worth: typed by the user. */
const PERSONAL = "personal";

const newest = (a, b) => (b.updatedAt > a.updatedAt ? b : a);

// A limit typed by the user has no source and no date, and says so.
const personalLimit = (limit) => ({
  ...limit,
  source: null,
  date: null,
  confidence: PERSONAL,
});

/**
 * Works out how far to trust an ingredient from its six limits. A missing
 * limit is never counted as safe (2.6).
 * @param {Record<string, {confidence: string}>} thresholds Limits by sub-group.
 * @returns {"unevaluated"|"estimated"|"sourced"|"personal"} The confidence.
 */
export function confidenceOf(thresholds) {
  if (!SUBGROUPS.every((group) => thresholds[group])) {
    return "unevaluated";
  }
  const kinds = new Set(Object.values(thresholds).map((t) => t.confidence));
  return ["personal", "estimated"].find((kind) => kinds.has(kind)) ?? "sourced";
}

function correctedEntry(base, correction) {
  const thresholds = { ...base.thresholds };
  for (const [group, limit] of Object.entries(correction?.thresholds ?? {})) {
    thresholds[group] = personalLimit(limit);
  }
  return {
    ...base,
    origin: "catalogue",
    thresholds,
    confidence: confidenceOf(thresholds),
    customId: correction?.id ?? null,
    corrected: Object.keys(correction?.thresholds ?? {}),
  };
}

function ownEntry(record) {
  const thresholds = Object.fromEntries(
    Object.entries(record.thresholds).map(([g, l]) => [g, personalLimit(l)]),
  );
  return {
    id: record.id,
    origin: "own",
    names: null,
    name: record.name,
    synonyms: { fr: [], en: [] },
    aisle: record.aisle,
    unit: record.unit,
    state: null,
    pieceWeightG: record.pieceWeightG ?? null,
    densityGPerMl: record.densityGPerMl ?? null,
    allergens: null,
    diets: [],
    ...ownCourse(record),
    category: record.category ?? null,
    cheeseTypes: record.cheeseTypes ?? [],
    saturatedFat: null,
    thresholds,
    confidence: confidenceOf(thresholds),
    customId: record.id,
    corrected: [],
  };
}

/**
 * Puts the catalogue and the personal records together: what the user sees.
 * A correction applies to the ingredient it names; one whose ingredient has
 * left the catalogue is kept but not shown, so that an update loses nothing
 * (CAT-07).
 * @param {{ingredients: object[]}} catalogue The embedded catalogue.
 * @param {object[]} records The personal records that are not deleted.
 * @returns {object[]} One entry per ingredient, the catalogue first.
 */
export function resolveIngredients(catalogue, records) {
  const corrections = new Map();
  for (const record of records.filter((r) => r.baseId)) {
    const known = corrections.get(record.baseId);
    corrections.set(record.baseId, known ? newest(known, record) : record);
  }
  const fromCatalogue = catalogue.ingredients.map((base) =>
    correctedEntry(base, corrections.get(base.id)),
  );
  const own = records.filter((record) => !record.baseId).map(ownEntry);
  return [...fromCatalogue, ...own];
}

/**
 * The name of an ingredient in a language. A personal ingredient keeps the
 * language it was typed in (LNG-05).
 * @param {{name: string|null, names: {fr: string, en: string}|null}} entry
 * @param {"fr"|"en"} language The language of the interface.
 * @returns {string} The name.
 */
export function entryName(entry, language) {
  return entry.name ?? entry.names[language] ?? entry.names.en;
}
