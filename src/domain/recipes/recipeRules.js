import { BASE_UNITS } from "../shopping/quantity.js";

/** The four meals of a day (2.2), in their order. */
export const MEALS = ["breakfast", "lunch", "snack", "dinner"];
/** The seasons (2.8); a recipe with all four is good all year. */
export const SEASONS = ["spring", "summer", "autumn", "winter"];
/** The kitchen equipment a recipe may need (S15). */
export const EQUIPMENT = [
  "oven",
  "microwave",
  "processor",
  "pressureCooker",
  "breadMachine",
];
/** Where a recipe comes from (2.7). */
export const RECIPE_SOURCES = [
  "personal",
  "thirdParty",
  "assistant",
  "project",
];
/**
 * Whether a recipe may be offered (SUS-01). A recipe from an assistant is "to
 * try" until the user has cooked it and validates it (REC-25).
 */
export const RECIPE_STATES = ["active", "suspended", "toTry"];
/** The languages a recipe is written in. */
export const RECIPE_LANGUAGES = ["fr", "en"];
/** The cost levels, from cheapest to dearest (S20). */
export const COSTS = [1, 2, 3];

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isFlag = (value) => typeof value === "boolean";
const isOneOf = (values) => (value) => values.includes(value);
const orNull = (isValid) => (value) => value === null || isValid(value);
const isMinutes = (value) => Number.isInteger(value) && value >= 0;
const isCount = (value) => Number.isInteger(value) && value >= 1;
const isAmount = (value) => Number.isFinite(value) && value > 0;
// A choice of several codes, at least one, each once.
const isSetOf = (values) => (value) =>
  Array.isArray(value) &&
  value.length > 0 &&
  new Set(value).size === value.length &&
  value.every(isOneOf(values));
const isSubsetOf = (values) => (value) =>
  Array.isArray(value) && (value.length === 0 || isSetOf(values)(value));

/**
 * Tells whether a value is one line of a recipe: an ingredient, its quantity
 * in the unit the ingredient is counted in, and whether it may be left out.
 * @param {unknown} value The value to check.
 * @returns {boolean} True for a valid line.
 */
export function isRecipeLine(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    isText(value.ingredientId) &&
    isAmount(value.quantity) &&
    BASE_UNITS.includes(value.unit) &&
    isFlag(value.optional)
  );
}

const isLines = (value) =>
  Array.isArray(value) && value.length > 0 && value.every(isRecipeLine);

/**
 * What a recipe holds, besides the common fields of a record (2.7). Used by
 * the repository before a write, and by a backup before a restore (JSN-13).
 */
export const RECIPE_RULES = {
  title: isText,
  servings: isCount,
  meals: isSetOf(MEALS),
  prepMinutes: isMinutes,
  cookMinutes: isMinutes,
  restMinutes: orNull(isMinutes),
  language: isOneOf(RECIPE_LANGUAGES),
  lines: isLines,
  steps: orNull(isText),
  portable: isFlag,
  equipment: isSubsetOf(EQUIPMENT),
  mainIngredientId: isText,
  seasons: isSetOf(SEASONS),
  state: isOneOf(RECIPE_STATES),
  cost: orNull(isOneOf(COSTS)),
  source: isOneOf(RECIPE_SOURCES),
  shareable: isFlag,
};

/**
 * Names the first field of a recipe that breaks its rules. The main
 * ingredient must be one of the recipe's own (2.7).
 * @param {object} fields The fields of a recipe.
 * @returns {string|null} The field, or null when the recipe is valid.
 */
export function invalidRecipeField(fields) {
  const wrong = Object.entries(RECIPE_RULES).find(
    ([name, isValid]) => !isValid(fields[name]),
  );
  if (wrong) {
    return wrong[0];
  }
  const own = fields.lines.map((line) => line.ingredientId);
  return own.includes(fields.mainIngredientId) ? null : "mainIngredientId";
}
