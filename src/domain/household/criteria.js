import { SUBGROUPS } from "../ingredients/subgroups.js";

// How much of a FODMAP sub-group a person takes (FOY-10, S08).
export const FODMAP_STATUSES = ["tolerated", "moderate", "limit"];

// The 14 allergens to declare in the European Union (FOY-13), as the
// catalogue names them.
export const EU_ALLERGENS = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "peanuts",
  "soy",
  "milk",
  "nuts",
  "celery",
  "mustard",
  "sesame",
  "sulphites",
  "lupin",
  "molluscs",
];

// Diets a person follows (FOY-14); "other" is typed in words.
export const PERSON_DIETS = ["vegetarian", "vegan", "noPork", "noAlcohol"];

// How much a disliked food is kept away (FOY-15).
export const DISLIKE_LEVELS = ["avoid", "never"];

/** @returns {Record<string, string>} Every sub-group tolerated. */
export const toleratedFodmap = () =>
  Object.fromEntries(SUBGROUPS.map((code) => [code, "tolerated"]));

/** @returns {Record<string, string>} The elimination preset (FOY-11). */
export const eliminationFodmap = () =>
  Object.fromEntries(SUBGROUPS.map((code) => [code, "limit"]));

/**
 * The criteria of a person with nothing declared: every sub-group
 * tolerated, no allergy, no diet, nothing disliked (FOY-10 to FOY-17).
 * @returns {object} The fields to add to a person.
 */
export function noCriteria() {
  return {
    fodmap: toleratedFodmap(),
    allergens: [],
    allergyOther: "",
    diets: [],
    dietOther: "",
    triggers: [],
    dislikes: [],
    lessSaturatedFat: false,
  };
}

/**
 * Keeps, of a change, only the fields that are criteria, so that nothing
 * else of a person can be changed this way.
 * @param {object} changes What the screen changes.
 * @returns {object} The criteria among them.
 */
export function criteriaOf(changes) {
  const keys = Object.keys(noCriteria());
  return Object.fromEntries(
    Object.entries(changes).filter(([key]) => keys.includes(key)),
  );
}
