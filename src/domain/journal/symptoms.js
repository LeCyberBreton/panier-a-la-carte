/** The longest name of a personal symptom, in characters. */
export const MAX_LABEL = 40;

/** The most personal symptoms a person can keep, hidden ones included. */
export const MAX_SYMPTOMS = 12;

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isNotedScore = (value) =>
  Number.isInteger(value) && value >= 0 && value <= 10;

/**
 * A personal symptom (JRN-03, J2): a name, which can change, and whether it is
 * hidden from the form. Its id ties the scores of past entries to it.
 * @param {unknown} value
 */
export const isSymptom = (value) =>
  value !== null &&
  typeof value === "object" &&
  isText(value.id) &&
  isText(value.label) &&
  typeof value.hidden === "boolean";

/** The scores of the personal symptoms noted, by symptom id. */
export const isCustomScores = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.entries(value).every(
    ([id, score]) => isText(id) && isNotedScore(score),
  );

/** @returns {object} The personal symptoms of a person, hidden ones too. */
export const symptomsOf = (person) => person?.symptoms ?? [];

/** @returns {Record<string, number>} The personal scores of an entry. */
export const customOf = (entry) => entry.custom ?? {};

/**
 * The symptoms to offer in the form (J2): the shown ones of the person, and a
 * hidden one only while the entry holds a score for it, so that nothing noted
 * disappears.
 * @param {object|undefined} person
 * @param {Record<string, number>} noted The scores of the entry.
 */
export const offeredSymptoms = (person, noted) =>
  symptomsOf(person).filter(({ id, hidden }) => !hidden || id in noted);

/**
 * The scores of an entry that belong to a symptom its person has: what is
 * left once the person changes, or a symptom is gone.
 * @param {object|undefined} person
 * @param {Record<string, number>} noted
 */
export function scoresOfPerson(person, noted) {
  const known = new Set(symptomsOf(person).map(({ id }) => id));
  return Object.fromEntries(
    Object.entries(noted).filter(([id]) => known.has(id)),
  );
}

/**
 * Cleans a list of symptoms before keeping it: names trimmed and cut, empty
 * ones and repeated ids dropped, at most MAX_SYMPTOMS.
 * @param {object[]} list
 */
export function cleanSymptoms(list) {
  const seen = new Set();
  return list
    .map((item) => ({ ...item, label: item.label.trim().slice(0, MAX_LABEL) }))
    .filter(({ id, label }) => label !== "" && !seen.has(id) && seen.add(id))
    .slice(0, MAX_SYMPTOMS);
}
