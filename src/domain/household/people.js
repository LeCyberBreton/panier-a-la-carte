import { noCriteria } from "./criteria.js";

// Age bands, not dates of birth: the least that proposes a portion (FOY-02).
export const AGE_BANDS = ["adult", "child", "toddler"];

// The portion proposed for each band: 11 years and more, 4 to 10, under 4.
export const DEFAULT_COEFFICIENT = { adult: 1, child: 0.6, toddler: 0.3 };

// A member eats at home; a guest comes now and then (FOY-03).
export const PERSON_KINDS = ["member", "guest"];

/**
 * Tells whether a portion coefficient can be kept: more than 0, 3 at most.
 * @param {unknown} value The coefficient.
 * @returns {boolean} Whether it is valid.
 */
export function isCoefficient(value) {
  return Number.isFinite(value) && value > 0 && value <= 3;
}

/**
 * The fields of a new person: only a name is needed, the rest is proposed and
 * can be completed later (FOY-05).
 * @param {{name: string, kind?: string, ageBand?: string}} choices What was
 *   given.
 * @returns {object} The person, with no criteria declared yet.
 */
export function newPerson({ name, kind = "member", ageBand = "adult" }) {
  return {
    name: name.trim(),
    kind,
    ageBand,
    coefficient: DEFAULT_COEFFICIENT[ageBand],
    ...noCriteria(),
    symptoms: [],
    watch: [],
    dismissed: {},
  };
}
