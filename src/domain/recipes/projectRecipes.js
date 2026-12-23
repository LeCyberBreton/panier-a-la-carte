import { RECIPE_RULES } from "./recipeRules.js";

/**
 * The recipes of the project, as the screens read a stored recipe, in the
 * language of the interface. They are read only; their suspension is kept
 * apart, in the settings (SUS-01).
 * @param {object[]} recipes The recipes of the embedded catalogue.
 * @param {"fr"|"en"} language The language of the interface.
 * @param {string[]} suspended The project recipes the user suspended.
 * @returns {object[]} One recipe each, with `origin: "project"`.
 */
export function projectRecipes(recipes, language, suspended) {
  return recipes.map((recipe) => ({
    id: recipe.id,
    origin: "project",
    title: recipe.title[language] ?? recipe.title.en,
    servings: recipe.servings,
    meals: recipe.meals,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    restMinutes: recipe.restMinutes,
    language,
    lines: recipe.lines,
    steps: (recipe.steps[language] ?? recipe.steps.en).join("\n"),
    portable: recipe.portable,
    equipment: recipe.equipment,
    mainIngredientId: recipe.mainIngredientId,
    seasons: recipe.seasons,
    state: suspended.includes(recipe.id) ? "suspended" : "active",
    cost: recipe.cost,
    source: "project",
    shareable: true,
    lowIn: recipe.lowIn,
  }));
}

/**
 * The fields of a recipe that a stored one holds, without its identity: to
 * copy a recipe of the project into the user's own (REC-03).
 * @param {object} recipe A recipe.
 * @returns {object} Its fields.
 */
export function recipeFieldsOf(recipe) {
  return Object.fromEntries(
    Object.keys(RECIPE_RULES).map((name) => [name, recipe[name]]),
  );
}
