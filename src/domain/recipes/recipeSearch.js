import { normalizeText } from "../ingredients/normalize.js";

/** No filter: every active recipe (SUS-03). */
export const NO_FILTERS = {
  text: "",
  maxPrep: null,
  season: null,
  meal: null,
  mainIngredientId: null,
  portable: false,
  equipment: null,
  suspended: false,
};

// Each filter tells whether a recipe passes it, or null when it is not set.
const TESTS = {
  text: (value) => {
    const wanted = normalizeText(value);
    return wanted
      ? (recipe) => normalizeText(recipe.title).includes(wanted)
      : null;
  },
  maxPrep: (value) =>
    value === null ? null : (recipe) => recipe.prepMinutes <= value,
  season: (value) =>
    value === null ? null : (recipe) => recipe.seasons.includes(value),
  meal: (value) =>
    value === null ? null : (recipe) => recipe.meals.includes(value),
  mainIngredientId: (value) =>
    value === null ? null : (recipe) => recipe.mainIngredientId === value,
  portable: (value) => (value ? (recipe) => recipe.portable : null),
  // The equipment at hand: a recipe needing anything else is left out.
  equipment: (value) =>
    value === null
      ? null
      : (recipe) => recipe.equipment.every((tool) => value.includes(tool)),
};

const stateTest = (filters) => (recipe) =>
  (recipe.state === "suspended") === filters.suspended;

/**
 * The filters that are set, by name.
 * @param {object} filters Filters, as NO_FILTERS.
 * @returns {string[]} Their names; the state is always applied.
 */
export function activeFilters(filters) {
  return Object.keys(TESTS).filter((name) => TESTS[name](filters[name]));
}

/**
 * The recipes that pass every filter (RCH-01 to RCH-06). Suspended recipes
 * are shown only, and alone, with the "suspended" filter (SUS-03).
 * @param {object[]} recipes The recipes.
 * @param {object} filters Filters, as NO_FILTERS.
 * @returns {object[]} The matches, in their order.
 */
export function filterRecipes(recipes, filters) {
  const tests = [
    stateTest(filters),
    ...activeFilters(filters).map((name) => TESTS[name](filters[name])),
  ];
  return recipes.filter((recipe) => tests.every((test) => test(recipe)));
}

/**
 * When nothing is found, names the filter to loosen: the one whose removal
 * finds the most recipes (RCH-07).
 * @param {object[]} recipes The recipes.
 * @param {object} filters Filters, as NO_FILTERS.
 * @returns {string|null} The filter, or null when none would help.
 */
export function filterToLoosen(recipes, filters) {
  let best = null;
  let most = 0;
  for (const name of activeFilters(filters)) {
    const found = filterRecipes(recipes, {
      ...filters,
      [name]: NO_FILTERS[name],
    }).length;
    if (found > most) {
      best = name;
      most = found;
    }
  }
  return best;
}
