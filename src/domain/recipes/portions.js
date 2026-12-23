/** How many people a recipe can be shown for: from one to twenty. */
export const PEOPLE = { least: 1, most: 20 };

/**
 * The quantity of a line of a recipe for another number of people, rounded
 * the way people measure: quarters under one, halves under ten, whole above.
 * @param {number} quantity The quantity written for the servings.
 * @param {number} servings The servings of the recipe.
 * @param {number} people The number of people asked for.
 * @returns {number} The quantity for them, never zero.
 */
export function scaledQuantity(quantity, servings, people) {
  if (people === servings) {
    return quantity;
  }
  const value = (quantity * people) / servings;
  let step = 1;
  if (value < 1) step = 0.25;
  else if (value < 10) step = 0.5;
  return Math.max(step, Math.round(value / step) * step);
}
