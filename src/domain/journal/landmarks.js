import { customOf } from "./symptoms.js";
import { SCALES } from "./entries.js";
import { mealsOf } from "./meals.js";

/** How many meals before a symptom make a landmark worth showing (J8). */
export const THRESHOLD = 3;

// The symptoms noted in an entry, personal ones included. The transit is not
// one: judging it would need a medical threshold (2.11).
const notedScores = (entry) =>
  [
    ...SCALES.map((scale) => entry[scale]),
    ...Object.values(customOf(entry)),
  ].filter((score) => score !== null && score !== undefined);

/**
 * What an entry says of symptoms (2.11): "symptom" when one is noted at 1 or
 * more, "clear" when some are noted and all at 0, "unknown" when none is
 * noted (JRN-02: not noted is not zero).
 * @param {object} entry
 * @returns {{kind: "symptom"|"clear"|"unknown", peak: number}}
 */
export function symptomsOf(entry) {
  const scores = notedScores(entry);
  const peak = Math.max(0, ...scores);
  if (scores.length === 0) {
    return { kind: "unknown", peak: 0 };
  }
  return { kind: peak >= 1 ? "symptom" : "clear", peak };
}

// The meals eaten of one person's entries, each once, with what followed.
function mealsFollowed(entries) {
  const found = new Map();
  for (const entry of entries) {
    const { kind, peak } = symptomsOf(entry);
    if (kind === "unknown") {
      continue;
    }
    for (const meal of mealsOf(entry).filter(
      ({ state }) => state === "eaten",
    )) {
      const key = `${meal.date}|${meal.meal}`;
      const seen = found.get(key) ?? { ...meal, peak: 0, before: false };
      found.set(key, {
        ...seen,
        before: seen.before || kind === "symptom",
        peak: Math.max(seen.peak, peak),
      });
    }
  }
  return [...found.values()];
}

/**
 * The landmarks of a person (2.11): for each food, how many meals eaten
 * before a symptom noted (J8), how many before an entry where all symptoms
 * noted were 0, and the mean of the highest score of the meals before. Foods
 * of the pantry are left out (CRS-03). A landmark counts and shows; it
 * concludes nothing.
 * @param {object[]} entries The entries of the journal.
 * @param {string} personId The person.
 * @param {string[]} pantry The foods always in stock.
 * @returns {{ingredientId: string, count: number, without: number,
 *   mean: number, meals: object[]}[]} The foods with at least one meal before
 *   a symptom, the most often first.
 */
export function landmarksOf(entries, personId, pantry) {
  const meals = mealsFollowed(entries.filter((e) => e.personId === personId));
  const foods = new Map();
  for (const meal of meals) {
    for (const id of meal.ingredientIds.filter((id) => !pantry.includes(id))) {
      const food = foods.get(id) ?? {
        ingredientId: id,
        before: [],
        without: 0,
      };
      if (meal.before) {
        food.before.push(meal);
      } else {
        food.without += 1;
      }
      foods.set(id, food);
    }
  }
  return [...foods.values()]
    .filter(({ before }) => before.length > 0)
    .map(({ ingredientId, before, without }) => ({
      ingredientId,
      count: before.length,
      without,
      mean: Math.round((10 * sum(before)) / before.length) / 10,
      meals: before.sort((a, b) => a.date.localeCompare(b.date)),
    }))
    .sort(
      (a, b) =>
        b.count - a.count || a.ingredientId.localeCompare(b.ingredientId),
    );
}

const sum = (meals) => meals.reduce((total, { peak }) => total + peak, 0);

/**
 * How a person classed a food (J9): "avoid" is a trigger, "watch" is kept in
 * sight. Only the user classes (JRN-21).
 * @param {object} person
 * @param {string} ingredientId
 * @returns {"avoid"|"watch"|null}
 */
export function classOf(person, ingredientId) {
  if (person.triggers.includes(ingredientId)) {
    return "avoid";
  }
  return (person.watch ?? []).includes(ingredientId) ? "watch" : null;
}

/**
 * The landmarks to put to the user (JRN-34): at THRESHOLD meals, for a food
 * not classed yet; after "ignore", only THRESHOLD meals more (J11).
 * @param {object[]} landmarks Those of the person.
 * @param {object} person
 */
export const pendingLandmarks = (landmarks, person) =>
  landmarks.filter(
    ({ ingredientId, count }) =>
      count >= THRESHOLD &&
      classOf(person, ingredientId) === null &&
      count >= (person.dismissed?.[ingredientId] ?? -THRESHOLD) + THRESHOLD,
  );
