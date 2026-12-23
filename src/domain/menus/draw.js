import { recipeScore, TOLERANCE } from "./rank.js";

export const NO_NUTRITION = { groups: {}, guidelines: [] };

// The recipes of the other slots, with their meal.
export const chosenIn = (slots, index, byRecipe) =>
  slots
    .filter((slot, place) => place !== index && slot.recipeId)
    .map((slot) => ({ recipe: byRecipe.get(slot.recipeId), meal: slot.meal }))
    .filter(({ recipe }) => recipe);

/**
 * Draws one of the best recipes for a slot: those within TOLERANCE of the
 * best score, so that the seed still gives other weeks.
 * @param {object[]} found The recipes that fit, in a fixed order.
 * @param {object} slot The slot.
 * @param {object} state What the week already holds.
 * @param {object} context As recipeScore, with random.
 * @returns {object} The recipe.
 */
export function drawBest(found, slot, state, context) {
  const scored = found.map((recipe) => ({
    recipe,
    score: recipeScore(recipe, slot, state, context),
  }));
  const best = Math.min(...scored.map(({ score }) => score));
  const pool = scored.filter(({ score }) => score <= best + TOLERANCE);
  return pool[Math.floor(context.random() * pool.length)].recipe;
}
