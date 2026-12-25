import { coursesOf, eatenIn, isCourse, takesCourses } from "./courses.js";
import { seededRandom } from "./random.js";

/**
 * Changes to a meal which, when they give it a dish by hand, also give it a
 * cheese and a dessert, unless it has some already (MEN-34).
 * @param {object} week The week, as shown.
 * @param {number} index The meal.
 * @param {(saved: object) => object} change The changes, from the saved slot.
 * @param {object|null} context What the generation needs; null while it is
 *   read: the changes are then left as they are.
 * @returns {(saved: object) => object} The changes to the saved slot.
 */
export const withCourses = (week, index, change, context) => (saved) => {
  const changes = change(saved);
  if (!context || !(changes.recipeId || changes.leftovers)) {
    return changes;
  }
  const slots = [...week.slots];
  slots[index] = { ...saved, ...changes };
  const extras = slots[index].extras ?? [];
  if (extras.some(isCourse) || !takesCourses(slots, index)) {
    return changes;
  }
  const full = {
    ...context,
    byRecipe: new Map(context.recipes.map((recipe) => [recipe.id, recipe])),
    random: seededRandom((week.seed ?? 0) + index),
  };
  const added = coursesOf(slots, index, eatenIn(slots), full);
  return { ...changes, extras: [...added, ...extras] };
};
