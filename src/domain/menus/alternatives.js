import { chosenIn, NO_NUTRITION } from "./draw.js";
import { countUses, fitting, followersOf } from "./generate.js";
import { seededRandom } from "./random.js";
import { recipeScore, weekState } from "./rank.js";

/**
 * Three other recipes for a slot (MEN-22): they fit it and stay under their
 * weekly repetitions, without the one in the slot; the best ranked first
 * (2.2, step 2), in a drawn order when they are equal.
 * @param {object} week The week.
 * @param {number} index The place of the slot among the 28.
 * @param {object} context recipes, byId, people, dayLimits, nutrition,
 *   budget.
 * @returns {object[]} Up to three recipes, always the same for the same week.
 */
export function alternatives(week, index, context) {
  const slot = week.slots[index];
  const others = week.slots.filter((_slot, place) => place !== index);
  const uses = countUses(others);
  const recipes = [...context.recipes].sort((a, b) => a.id.localeCompare(b.id));
  const found = fitting(slot, {
    ...context,
    recipes,
    week,
    uses,
    followers: followersOf(week.slots, index),
  }).filter((recipe) => recipe.id !== slot.recipeId);
  const ranking = {
    ...context,
    nutrition: context.nutrition ?? NO_NUTRITION,
    brings: new Map(),
  };
  const byRecipe = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const state = weekState(chosenIn(week.slots, index, byRecipe), ranking);
  const random = seededRandom((week.seed ?? 0) + index + 1);
  const ranked = found
    .map((recipe) => ({
      recipe,
      score: recipeScore(recipe, slot, state, ranking),
      order: random(),
    }))
    .sort((a, b) => a.score - b.score || a.order - b.order);
  return ranked.slice(0, 3).map(({ recipe }) => recipe);
}
