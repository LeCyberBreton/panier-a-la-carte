import { parseQuantity } from "../shopping/quantity.js";
import { SEASONS, invalidRecipeField } from "./recipeRules.js";

/**
 * A new recipe, as the form starts it: good all year, active, personal
 * (2.7). The numbers stay text until the form is read.
 * @param {"fr"|"en"} language The language of the interface.
 * @returns {object} The fields of the form.
 */
export function emptyRecipeForm(language) {
  return {
    title: "",
    servings: "4",
    meals: [],
    prepMinutes: "",
    cookMinutes: "0",
    restMinutes: "",
    language,
    lines: [],
    steps: "",
    portable: false,
    equipment: [],
    mainIngredientId: "",
    seasons: [...SEASONS],
    state: "active",
    cost: "",
    source: "personal",
    shareable: true,
  };
}

const text = (value) => (value === null ? "" : String(value));

/**
 * Puts a stored recipe into the form, to change it.
 * @param {object} recipe A stored recipe.
 * @returns {object} The fields of the form.
 */
export function recipeToForm(recipe) {
  return {
    ...emptyRecipeForm(recipe.language),
    ...recipe,
    servings: text(recipe.servings),
    prepMinutes: text(recipe.prepMinutes),
    cookMinutes: text(recipe.cookMinutes),
    restMinutes: text(recipe.restMinutes),
    steps: text(recipe.steps),
    cost: text(recipe.cost),
    lines: recipe.lines.map((line) => ({
      ...line,
      quantity: text(line.quantity),
    })),
  };
}

const NUMBER = /^\d+$/;
// Whole minutes or servings; an empty optional field is null.
const wholeNumber = (value, optional = false) => {
  const trimmed = value.trim();
  if (optional && trimmed === "") {
    return null;
  }
  return NUMBER.test(trimmed) ? Number(trimmed) : Number.NaN;
};

function fieldsOf(form) {
  return {
    title: form.title.trim(),
    servings: wholeNumber(form.servings),
    meals: form.meals,
    prepMinutes: wholeNumber(form.prepMinutes),
    cookMinutes: wholeNumber(form.cookMinutes),
    restMinutes: wholeNumber(form.restMinutes, true),
    language: form.language,
    lines: form.lines.map((line) => ({
      ingredientId: line.ingredientId,
      quantity: parseQuantity(line.quantity),
      unit: line.unit,
      optional: line.optional,
    })),
    steps: form.steps.trim() || null,
    portable: form.portable,
    equipment: form.equipment,
    mainIngredientId: form.mainIngredientId,
    seasons: form.seasons,
    state: form.state,
    cost: form.cost === "" ? null : Number(form.cost),
    source: form.source,
    shareable: form.shareable,
  };
}

/**
 * Reads the form of a recipe (REC-01).
 * @param {object} form The fields of the form.
 * @returns {{fields: object}|{error: string}} The recipe to store, or the
 *   first field to correct; "quantity" when a line has none.
 */
export function readRecipeForm(form) {
  const fields = fieldsOf(form);
  const wrong = invalidRecipeField(fields);
  const unweighed = fields.lines.some((line) => line.quantity === null);
  if (wrong === "lines" && fields.lines.length > 0 && unweighed) {
    return { error: "quantity" };
  }
  return wrong ? { error: wrong } : { fields };
}
