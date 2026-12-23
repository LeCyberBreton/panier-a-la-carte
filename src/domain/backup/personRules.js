import {
  DISLIKE_LEVELS,
  EU_ALLERGENS,
  FODMAP_STATUSES,
  PERSON_DIETS,
  noCriteria,
} from "../household/criteria.js";
import { AGE_BANDS, PERSON_KINDS, isCoefficient } from "../household/people.js";
import { SUBGROUPS } from "../ingredients/subgroups.js";
import { isSymptom } from "../journal/symptoms.js";

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isString = (value) => typeof value === "string";
const isOneOf = (values) => (value) => values.includes(value);
const isListOf = (check) => (value) =>
  Array.isArray(value) && value.every(check);
const isFodmapMap = (value) =>
  value !== null &&
  typeof value === "object" &&
  SUBGROUPS.every((code) => FODMAP_STATUSES.includes(value[code]));
const isDislike = (item) =>
  isText(item?.ingredientId) && DISLIKE_LEVELS.includes(item.level);

// The foods the user ignored, each with the count of meals at that moment.
const isDismissed = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.entries(value).every(
    ([id, count]) => isText(id) && Number.isInteger(count) && count >= 0,
  );

/**
 * What a person of a backup holds (FOY-01 to FOY-17): its portion, and what
 * it takes or avoids.
 */
export const PERSON_RULES = {
  name: isText,
  kind: isOneOf(PERSON_KINDS),
  ageBand: isOneOf(AGE_BANDS),
  coefficient: isCoefficient,
  fodmap: isFodmapMap,
  allergens: isListOf(isOneOf(EU_ALLERGENS)),
  allergyOther: isString,
  diets: isListOf(isOneOf(PERSON_DIETS)),
  dietOther: isString,
  triggers: isListOf(isText),
  dislikes: isListOf(isDislike),
  lessSaturatedFat: (value) => typeof value === "boolean",
  symptoms: isListOf(isSymptom),
  watch: isListOf(isText),
  dismissed: isDismissed,
};

/** A person saved before the criteria has none declared. */
export const PERSON_DEFAULTS = {
  ...noCriteria(),
  symptoms: [],
  watch: [],
  dismissed: {},
};
